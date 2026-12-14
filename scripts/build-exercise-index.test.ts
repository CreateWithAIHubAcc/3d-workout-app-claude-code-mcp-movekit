import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const script = join(__dirname, 'build-exercise-index.mjs');

function run(catalog: unknown | null, files: string[] = []) {
  const dir = mkdtempSync(join(tmpdir(), 'reproom-index-'));
  const movekit = join(dir, 'movekit');
  const out = join(dir, 'out');
  mkdirSync(join(movekit, 'assets'), { recursive: true });
  for (const f of files) writeFileSync(join(movekit, f), 'x');
  if (catalog !== null) writeFileSync(join(movekit, 'catalog.json'), JSON.stringify(catalog));
  execFileSync(process.execPath, [script], {
    env: { ...process.env, REPROOM_MOVEKIT_DIR: movekit, REPROOM_INDEX_OUT_DIR: out },
    stdio: 'pipe',
  });
  const text = readFileSync(join(out, 'exercises.ts'), 'utf8');
  rmSync(dir, { recursive: true, force: true });
  return text;
}

const entry = (slug: string, extra: object = {}) => ({
  id: slug,
  slug,
  name: slug,
  files: { video: { path: `assets/${slug}.mp4` }, poster: { path: `assets/${slug}.webp` } },
  ...extra,
});

describe('build-exercise-index', () => {
  it('writes an empty list when catalog.json is missing', () => {
    const text = run(null);
    expect(text).toContain('export const exercises: Exercise[] = [\n\n];');
    expect(text).toContain('"count":0');
  });

  it('includes exercises whose files exist and skips ones with missing files', () => {
    const text = run({ account: 'sample', exercises: [entry('a'), entry('b')] }, ['assets/a.mp4', 'assets/a.webp', 'assets/b.mp4']);
    expect(text).toContain('"slug": "a"');
    expect(text).not.toContain('"slug": "b"');
    expect(text).toMatch(/"video": require\(".*movekit\/assets\/a\.mp4"\)/);
  });

  it('fills defaults for missing fields and ignores extra ones', () => {
    const text = run({ exercises: [entry('a', { difficulty: 'expert', sha256: 'secret-hash', equipment: [] })] }, [
      'assets/a.mp4',
      'assets/a.webp',
    ]);
    expect(text).toContain('"difficulty": "beginner"');
    expect(text).toContain('"Bodyweight"');
    expect(text).not.toContain('secret-hash');
  });

  it('never reaches outside the movekit folder', () => {
    const text = run({ exercises: [entry('a', { files: { video: { path: '../../evil.mp4' }, poster: { path: 'assets/a.webp' } } })] }, [
      'assets/a.webp',
    ]);
    expect(text).not.toContain('evil');
  });
});
