export interface FrameSequenceOptions {
  canvas: HTMLCanvasElement
  frames: string[]
  fit?: 'cover' | 'contain'
  clear?: boolean
  concurrency?: number
  windowRadius?: number
}

/**
 * Windowed progressive AVIF frame-sequence controller for <canvas>.
 * Loads frames with bounded concurrency, prioritizes a sliding window around the
 * active scroll frame, and falls back to the nearest loaded neighbor so scrubbing
 * never flickers blank.
 */
export class FrameSequenceCanvas {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D | null
  private frames: string[]
  private images: (HTMLImageElement | null)[]
  private loading: Set<number> = new Set()
  private failed: Set<number> = new Set()
  private activeQueue = 0
  private concurrency: number
  private windowRadius: number
  private fit: 'cover' | 'contain'
  private clear: boolean
  private currentIdx = 0
  private lastDrawnIdx = -1
  private destroyed = false
  private resizeObserver: ResizeObserver | null = null

  constructor(opts: FrameSequenceOptions) {
    this.canvas = opts.canvas
    this.ctx = opts.canvas.getContext('2d')
    this.frames = opts.frames
    this.images = new Array(opts.frames.length).fill(null)
    this.fit = opts.fit ?? 'cover'
    this.clear = opts.clear ?? true
    this.concurrency = opts.concurrency ?? 6
    this.windowRadius = opts.windowRadius ?? 28

    this.resize()
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        if (!this.destroyed) this.resize()
      })
      this.resizeObserver.observe(this.canvas)
    }
    this.preloadWindow(0)
    // Load keyframe spine evenly spaced across sequence for instant scrubbing feedback
    const stride = Math.max(1, Math.floor(this.frames.length / 12))
    for (let i = 0; i < this.frames.length; i += stride) {
      this.enqueue(i)
    }
  }

  public resize() {
    const rect = this.canvas.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect.width || this.canvas.offsetWidth || window.innerWidth))
    const h = Math.max(1, Math.round(rect.height || this.canvas.offsetHeight || window.innerHeight))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const targetW = Math.round(w * dpr)
    const targetH = Math.round(h * dpr)
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW
      this.canvas.height = targetH
      this.lastDrawnIdx = -1
      this.drawNearest(this.currentIdx)
    }
  }

  public setProgress(progress: number) {
    if (this.destroyed || this.frames.length === 0) return
    const clamped = Math.max(0, Math.min(1, progress))
    const idx = Math.min(this.frames.length - 1, Math.round(clamped * (this.frames.length - 1)))
    if (idx === this.currentIdx && this.lastDrawnIdx === idx) return
    this.currentIdx = idx
    this.preloadWindow(idx)
    this.drawNearest(idx)
  }

  private preloadWindow(center: number) {
    const start = Math.max(0, center - Math.floor(this.windowRadius * 0.4))
    const end = Math.min(this.frames.length - 1, center + this.windowRadius)
    for (let i = center; i <= end; i++) this.enqueue(i)
    for (let i = center - 1; i >= start; i--) this.enqueue(i)
  }

  private enqueue(idx: number) {
    if (
      this.destroyed ||
      this.images[idx] ||
      this.loading.has(idx) ||
      this.failed.has(idx) ||
      this.activeQueue >= this.concurrency
    ) {
      return
    }
    this.loading.add(idx)
    this.activeQueue++
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      this.loading.delete(idx)
      this.activeQueue--
      if (this.destroyed) return
      this.images[idx] = img
      if (idx === this.currentIdx || this.lastDrawnIdx === -1) {
        this.drawNearest(this.currentIdx)
      }
      this.preloadWindow(this.currentIdx)
    }
    img.onerror = () => {
      this.loading.delete(idx)
      this.failed.add(idx)
      this.activeQueue--
      if (!this.destroyed) this.preloadWindow(this.currentIdx)
    }
    img.src = this.frames[idx]
  }

  private drawNearest(target: number) {
    if (!this.ctx) return
    let img = this.images[target]
    let chosen = target
    if (!img) {
      for (let d = 1; d < this.frames.length; d++) {
        if (target - d >= 0 && this.images[target - d]) {
          img = this.images[target - d]
          chosen = target - d
          break
        }
        if (target + d < this.frames.length && this.images[target + d]) {
          img = this.images[target + d]
          chosen = target + d
          break
        }
      }
    }
    if (!img || !img.naturalWidth) return
    if (chosen === this.lastDrawnIdx) return
    this.lastDrawnIdx = chosen

    const cw = this.canvas.width
    const ch = this.canvas.height
    if (this.clear) {
      this.ctx.clearRect(0, 0, cw, ch)
    }

    const iw = img.naturalWidth
    const ih = img.naturalHeight
    const scale =
      this.fit === 'cover' ? Math.max(cw / iw, ch / ih) : Math.min(cw / iw, ch / ih)
    const dw = iw * scale
    const dh = ih * scale
    const dx = (cw - dw) / 2
    const dy = (ch - dh) / 2
    this.ctx.drawImage(img, dx, dy, dw, dh)
  }

  public destroy() {
    this.destroyed = true
    this.resizeObserver?.disconnect()
    this.resizeObserver = null
    this.images = []
    this.loading.clear()
  }
}
