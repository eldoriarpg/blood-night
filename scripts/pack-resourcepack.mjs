/*
 *     SPDX-License-Identifier: AGPL-3.0-only
 *
 *     Copyright (C) RainbowDashLabs and Contributor
 */

/**
 * Zips the resource pack in plugin/resourcepack into build/resourcepack/bloodnight.zip, which releases attach and the
 * local pack server serves. Entries are sorted and dated alike, so the same pack always gives the same file and the
 * same hash. ZIP dates are written in local time, so the date is a local one: every time zone gives the same bytes.
 */
import {mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs'
import {dirname, join, relative} from 'node:path'
import {fileURLToPath} from 'node:url'
import {zipSync} from 'fflate'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const source = join(root, 'plugin', 'resourcepack')
const target = join(root, 'build', 'resourcepack', 'bloodnight.zip')
const date = new Date(2020, 0, 1)

const files = readdirSync(source, {recursive: true, withFileTypes: true})
  .filter(entry => entry.isFile())
  .map(entry => join(entry.parentPath, entry.name))
  .sort()
const entries = Object.fromEntries(files.map(file => [
  relative(source, file).split('\\').join('/'),
  [readFileSync(file), {mtime: date, level: 9}],
]))

mkdirSync(dirname(target), {recursive: true})
writeFileSync(target, zipSync(entries))
console.log(`Packed ${files.length} files into ${relative(root, target)}.`)
