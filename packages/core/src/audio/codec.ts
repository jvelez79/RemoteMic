import type { AudioConfig } from '@remotemic/types';

export class AudioEncoder {
  private config: AudioConfig;

  constructor(config: AudioConfig) {
    this.config = config;
  }

  encode(samples: Float32Array): Uint8Array {
    // For PCM codec, convert Float32 samples to 16-bit PCM
    if (this.config.codec === 'pcm') {
      return this.encodePCM(samples);
    }

    // For Opus codec, we would use a WebAssembly Opus encoder
    // For now, fall back to PCM
    return this.encodePCM(samples);
  }

  private encodePCM(samples: Float32Array): Uint8Array {
    // Convert Float32 [-1, 1] to Int16 [-32768, 32767]
    const pcmData = new Int16Array(samples.length);

    for (let i = 0; i < samples.length; i++) {
      // Clamp to [-1, 1] range
      let sample = samples[i] ?? 0;
      sample = Math.max(-1, Math.min(1, sample));

      // Convert to 16-bit signed integer
      pcmData[i] = Math.round(sample * 32767);
    }

    // Return as Uint8Array (little-endian byte order)
    return new Uint8Array(pcmData.buffer);
  }
}

export class AudioDecoder {
  private config: AudioConfig;

  constructor(config: AudioConfig) {
    this.config = config;
  }

  decode(data: Uint8Array): Float32Array {
    // For PCM codec, convert 16-bit PCM back to Float32
    if (this.config.codec === 'pcm') {
      return this.decodePCM(data);
    }

    // For Opus codec, we would use a WebAssembly Opus decoder
    // For now, fall back to PCM
    return this.decodePCM(data);
  }

  private decodePCM(data: Uint8Array): Float32Array {
    // Convert Uint8Array to Int16Array
    const pcmData = new Int16Array(data.buffer, data.byteOffset, data.byteLength / 2);

    // Convert Int16 [-32768, 32767] to Float32 [-1, 1]
    const samples = new Float32Array(pcmData.length);

    for (let i = 0; i < pcmData.length; i++) {
      samples[i] = (pcmData[i] ?? 0) / 32767;
    }

    return samples;
  }
}
