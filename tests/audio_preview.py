"""Re-render the recorded pointer demo's music and timed FX using the game's six supplied clips."""
from pathlib import Path
import json, os, wave, subprocess
import numpy as np
from math import ceil

os.chdir(Path(__file__).resolve().parent.parent)
meta = json.loads(Path('qa/movie.json').read_text(encoding='utf-8'))
sr = 48000
length = round(meta['frames']/meta['fps']*sr)
fx_bus = np.zeros((length, 2), dtype=np.float32)
music_bus = np.zeros_like(fx_bus)
samples = {}
def cached(name):
    if name not in samples:
        raw = subprocess.check_output([os.environ.get("FFMPEG", "ffmpeg"), "-v", "error", "-i", f"assets/{name}.mp3", "-ac", "2", "-ar", "48000", "-f", "f32le", "-"])
        samples[name] = np.frombuffer(raw, dtype="<f4").reshape(-1, 2)
    return samples[name]

def sample(name, indices):
    wave = cached(name)
    idx = indices.astype(np.int64)
    blend = np.minimum(1.0, np.maximum(0, indices - idx)).astype(np.float32)[:,None]
    return wave[idx % len(wave)] * (1-blend) + wave[(idx+1) % len(wave)] * blend

def rms(x):
    return float(10*np.log10(1e-12+np.mean(x*x)))
def envelope(n, fadein, fadeout):
    return np.minimum(1, np.minimum(np.arange(n)/(fadein*sr), np.arange(n-1,-1,-1)/(fadeout*sr)))[:,None]

last_hit=-100
for t, name, offset, duration, speed, level, kind in meta['clicks']:
    if kind=='hit' and t-last_hit < .035:
        continue
    if kind=='hit':
        last_hit = t
    start = round(t*sr)
    n = min(length-start, round(duration/speed*sr))
    weights = envelope(n, .022 if name=='cheer' else .004, .084 if name=='cheer' else .025)
    effect = sample(name, offset*sr+np.arange(n)*speed) * weights
    fx_bus[start:start+n] += effect * level
tracks = meta['music']
for j,(t, name, speed, level) in enumerate(tracks):
    if name=='off' or (j and tracks[j-1][1]==name):
        continue
    i = j+1
    while i<len(tracks) and tracks[i][1]==name:
        i+=1
    end = tracks[i][0] if i<len(tracks) else length/sr
    start = round(sr*t)
    stop = min(length,round(sr*(end+.27)))
    n = stop-start
    rates = np.full(n, speed, dtype=np.float64)
    for when, _, r, _ in tracks[j+1:i]:
        index = round(sr*(when-t))
        hi = min(n,index+round(.065*sr))
        rates[index:hi] = np.linspace(rates[max(0,index-1)], r, hi-index, endpoint=False)
        rates[hi:] = r
    positions = np.cumsum(rates)
    positions %= min(len(cached(name)), sr*(32 if name=='tape' else 24))
    elapsed = np.arange(n)/sr
    trim = (1-np.exp(-elapsed/.036))*np.exp(-np.maximum(elapsed-(end-t),0)/.045)
    music_bus[start:stop] += sample(name, positions) * trim[:,None]*level

# Scale the two game buses together for preview playback. Keep music continuous between rounds.
mix = .8*(music_bus*meta['prefs']['music']*.006 + fx_bus*meta['prefs']['sound']*.012)
print('Source rms',rms(fx_bus),rms(music_bus),rms(mix),'peak',np.max(abs(mix)))
# Smooth peak compression on transients, then leave headroom for AAC.
gain = min(4,10**((-18.8-rms(mix))/20))
mix = .86*np.tanh(mix*gain/.86)
mix *= envelope(length,.03,.24)
print('Preview',len(mix)/sr,'s', 'RMS', round(rms(mix),2), 'dB, peak',20*np.log10(np.max(np.abs(mix))))
with wave.open('qa/demo-mix.wav','wb') as out:
    out.setparams((2, 2, sr, 0, 'NONE', 'not compressed'))
    out.writeframes(np.rint(mix * 32767).astype('<i2').tobytes())
