// Store the HD masters in numbered parts, then restore the exact files for Vite.
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const source = 'media-source/maya'
const destination = 'public/media/maya'
const masters = {
  "aligners.mp4": "53b8bfc11859f78e026576c7a676513813749383483ec84d9148d39b15d266c1",
  "calm.mp4": "1c191f90faad3cd467976c0375c9dd702009c26a8bd34ded3e5880743b52998f",
  "clinic.mp4": "7ede96feda75695cf3645806bb8a1cb1a1edc323a5e04f0a237b3c16d49da5b9",
  "implants.mp4": "a1d34cbc70d7803b101a955a2297b347c7de7cb9a99bf4a582225d13aa034545",
  "opinion.mp4": "844e76b25735c4a788014fbfee54993aad98673f0c7d36fc7d364201c75a3a97",
  "plan.mp4": "432a3c42c14b0f163117ac63d707a2644babfb59b195a61805e7343efec03e44",
  "rehab.mp4": "c77e9a95498a73606a6c63722b531018eabae22cceb82abe8146479b5cba5325",
  "scan.mp4": "793dd6efb0f4530a9c05c5e602fbab9e2f23189cb0997a858a0a5aa446a490af",
  "veneers.mp4": "198cd57592f69d7054f1fdb52989fd4f106154989f393903f9aadea315c32b33",
  "visit.mp4": "19742eaf18212266559db970d3433c71796c974cdc8b41bff43d63aae4845d0f"
}

mkdirSync(destination, { recursive: true })
const entries = readdirSync(source)
for (const [name, expected] of Object.entries(masters)) {
  const parts = entries.filter(part => part.startsWith(name + '.')).sort()
  const file = Buffer.concat(parts.map(part => readFileSync(join(source, part))))
  if (createHash('sha256').update(file).digest('hex') !== expected) {
    throw new Error('Missing or damaged source for ' + name)
  }
  writeFileSync(join(destination, name), file)
}
console.log('Verified and restored ' + Object.keys(masters).length + ' Maya videos')
