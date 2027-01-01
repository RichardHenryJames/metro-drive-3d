/** Runs generator jobs a few milliseconds per frame, most urgent first. */
export type Job = Generator<void, void, void>;

export class Scheduler {
  private readonly jobs = new Map<string, { job: Job; priority: number }>();

  get size(): number {
    return this.jobs.size;
  }

  has(key: string): boolean {
    return this.jobs.has(key);
  }

  add(key: string, priority: number, job: Job): void {
    this.jobs.set(key, { job, priority });
  }

  prioritise(key: string, priority: number): void {
    const entry = this.jobs.get(key);
    if (entry) entry.priority = priority;
  }

  cancel(key: string): void {
    this.jobs.get(key)?.job.return();
    this.jobs.delete(key);
  }

  clear(): void {
    for (const key of [...this.jobs.keys()]) this.cancel(key);
  }

  /** Advance jobs until the budget (ms) is spent. */
  run(budget: number): void {
    const end = performance.now() + budget;
    while (this.jobs.size) {
      let key = '';
      let best: { job: Job; priority: number } | undefined;
      for (const [k, entry] of this.jobs) if (!best || entry.priority < best.priority) [key, best] = [k, entry];
      let done = false;
      while (!done) {
        try {
          done = !!best!.job.next().done;
        } catch (error) {
          console.error(`Building ${key} failed`, error);
          done = true;
        }
        if (!done && performance.now() >= end) return;
      }
      this.jobs.delete(key);
      if (performance.now() >= end) return;
    }
  }
}
