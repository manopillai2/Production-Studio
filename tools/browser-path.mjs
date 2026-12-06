// The headless Chromium the tools drive: Chrome if installed, otherwise Edge (same engine, same GPU flags). Override with CHROME_PATH.
// GL_ARGS: the GPU (Direct3D 11) by default. This PC has an RTX 5060 Ti; the old laptop needed software GL, so tools used to default to it.
// Set GPU=0 to force the software renderer (swiftshader), e.g. to compare against a machine without a GPU.
import fs from 'node:fs';
const CANDIDATES = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'];
export const CHROME = process.env.CHROME_PATH || CANDIDATES.find((p) => fs.existsSync(p)) || CANDIDATES[0];
export const GL_ARGS = process.env.GPU === '0'
  ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-webgl'];
