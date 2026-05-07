import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import os from 'node:os'
import path from 'node:path'
import { getSkillPaths } from '../src/config.js'

describe('getSkillPaths', () => {
  let originalEnv: string | undefined

  beforeEach(() => {
    originalEnv = process.env.SKILL_PATHS
    delete process.env.SKILL_PATHS
  })

  afterEach(() => {
    if (originalEnv === undefined) {
      delete process.env.SKILL_PATHS
    } else {
      process.env.SKILL_PATHS = originalEnv
    }
  })

  describe('defaults', () => {
    it('returns the three default paths when env var is unset', () => {
      const paths = getSkillPaths()
      // If cwd === homedir, the dedup collapses to 2 entries
      expect(paths.length).toBeGreaterThanOrEqual(2)
      expect(paths.length).toBeLessThanOrEqual(3)
      expect(paths).toContain(path.resolve(os.homedir(), '.claude', 'skills'))
      expect(paths).toContain(path.resolve(process.cwd(), '.claude', 'skills'))
      expect(paths).toContain(path.resolve(os.homedir(), '.claude', 'plugins'))
    })

    it('falls back to defaults on empty string', () => {
      process.env.SKILL_PATHS = ''
      const paths = getSkillPaths()
      expect(paths.length).toBeGreaterThanOrEqual(2)
      expect(paths).toContain(path.resolve(os.homedir(), '.claude', 'skills'))
    })

    it('falls back to defaults on whitespace-only', () => {
      process.env.SKILL_PATHS = '   '
      const paths = getSkillPaths()
      expect(paths).toContain(path.resolve(os.homedir(), '.claude', 'skills'))
    })
  })

  describe('SKILL_PATHS env var', () => {
    it('uses only env paths when set', () => {
      const sep = path.delimiter
      process.env.SKILL_PATHS = `/foo${sep}/bar`
      const paths = getSkillPaths()
      expect(paths.length).toBe(2)
      expect(paths).toContain(path.resolve('/foo'))
      expect(paths).toContain(path.resolve('/bar'))
      expect(paths).not.toContain(path.resolve(os.homedir(), '.claude', 'skills'))
    })

    it('handles cross-platform separators', () => {
      process.env.SKILL_PATHS = ['foo', 'bar', 'baz'].join(path.delimiter)
      const paths = getSkillPaths()
      expect(paths.length).toBe(3)
    })

    it('filters empty entries', () => {
      const sep = path.delimiter
      process.env.SKILL_PATHS = `/foo${sep}${sep}/bar` // double separator
      const paths = getSkillPaths()
      expect(paths.length).toBe(2)
      expect(paths).toEqual([path.resolve('/foo'), path.resolve('/bar')])
    })

    it('deduplicates', () => {
      const sep = path.delimiter
      process.env.SKILL_PATHS = `/foo${sep}/foo${sep}/bar`
      const paths = getSkillPaths()
      expect(paths.length).toBe(2)
    })

    it('resolves to absolute paths', () => {
      process.env.SKILL_PATHS = './rel-skills'
      const paths = getSkillPaths()
      expect(path.isAbsolute(paths[0])).toBe(true)
      expect(paths[0]).toBe(path.resolve('./rel-skills'))
    })
  })

  describe('purity', () => {
    it('does not mutate process.env', () => {
      process.env.SKILL_PATHS = '/foo'
      getSkillPaths()
      expect(process.env.SKILL_PATHS).toBe('/foo')
    })
  })
})
