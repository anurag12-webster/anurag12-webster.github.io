---
title: "Neural Audio Codecs: How Sound Becomes Tokens"
description: "A from-scratch guide to neural audio codecs: encoders, quantizers, decoders, semantic tokens, and the papers and repos behind EnCodec, Mimi, SNAC, DAC and the rest."
author: "Anurag Kanade"
date: "2026-12-20"
categories: ["speech-synthesis", "codecs", "quantization"]
---

*A language model reads tokens, and sound does not come in tokens. It comes as tens of thousands of numbers every second. Before a model can speak, something has to turn sound into a short list of symbols, and then turn those symbols back into a voice you would recognise. That is the job of a neural audio codec, and a lot of modern speech models are built on top of one.*

---

## Who This Is For

In my [RVQ post](/blog/neural-audio-codec-rvq) we looked at one part of a codec, the quantizer. This one covers the whole thing, from what a sound file is to the models people use today, with their papers and code.

Earlier this year I trained a [small full-duplex speech model](/blog/shrinking-full-duplex-speech) on top of Mimi, and its hardest problem came down to how the codec splits up sound. Some of those lessons are in here, along with a few experiments run for this post.

If you are new, read it top to bottom. If you already know how RVQ works, jump to [semantic tokens](#semantic-and-acoustic-tokens) or the [table of codecs](#the-codecs-their-papers-and-their-code).

## Why Compress Sound At All?

Sound is air pressure changing over time. A computer measures that pressure many times a second and writes each measurement down. For speech a common setup is 24,000 measurements a second, 16 bits each:

$$24{,}000 \times 16 = 384{,}000 \text{ bits per second} = 384 \text{ kbps}$$

CD audio is stereo at 44,100 samples a second, which comes to 1,411 kbps. That number, the **bitrate**, is the one to watch through this whole post.

![How many kilobits each format spends on one second of sound. Neural codecs sit far below the formats we grew up with.](/figures/neural-audio-codecs/bitrates.svg)

Formats like MP3 and Opus already brought this down a lot. They work because people studied hearing and wrote rules by hand: which frequencies we notice, and which get hidden behind louder ones. A neural codec learns its own rules from data, by compressing a lot of audio and being scored on how well it can rebuild it.

> **NOTE:** Smaller files and cheaper calls are the old reason to care about this. The newer one, which drives most of the research today, is that a language model needs sound as a short sequence of tokens.

---

## The Shape of Every Neural Codec

Nearly every codec in this post has the same three parts.

![The three parts of a codec, with numbers from Mimi. Only the tokens in the middle are stored or sent.](/figures/neural-audio-codecs/pipeline.svg)

1. **Encoder.** Shrinks the waveform into a much slower sequence of vectors.
2. **Quantizer.** Swaps each vector for whole numbers picked from a fixed list. These are the tokens.
3. **Decoder.** Turns the tokens back into a waveform.

All three are trained together, so the encoder learns to keep what the decoder needs. [SoundStream](https://arxiv.org/abs/2107.03312) set this pattern in 2021. In its listening tests, SoundStream at 3 kbps beat Opus at 12 kbps.

## The Encoder: From Samples to Frames

The encoder is usually a stack of **strided convolutions**. A convolution with stride 4 moves forward four steps at a time, so its output is four times shorter than its input. Stack a few and the sequence shrinks quickly.

Take [Mimi](https://arxiv.org/abs/2410.00037), the codec inside Moshi. Its strides are 4, 5, 6, 8 and 2:

$$4 \times 5 \times 6 \times 8 \times 2 = 1{,}920$$

So 1,920 samples become one vector. At 24,000 samples a second that is 80 ms of sound per vector, or 12.5 vectors a second. Each of these steps is called a **frame**, and 12.5 Hz is the **frame rate**.

![One 80 ms frame of sound on its way through Mimi's encoder. Each layer makes the sequence shorter.](/figures/neural-audio-codecs/strides.svg)

By the end, a single vector of 512 values has to describe everything that happened in those 80 ms.

Newer encoders add other layers on top:

- **LSTM layers**, in EnCodec and BigCodec, to remember what came earlier
- **Transformer layers**, in Mimi, to look across a longer stretch of sound
- **No convolutions at all**, in [MOSS](https://arxiv.org/abs/2602.10934), which is a transformer from end to end

### Streaming

A normal convolution looks at samples on both sides of the current one. That is fine for a file, but in a live call the right side has not happened yet. A **causal** convolution only looks back, which is what lets a codec stream.

![A normal convolution needs future audio. A causal one does not, so it can run during a call.](/figures/neural-audio-codecs/causal.svg)

EnCodec's 24 kHz model streams 320 samples at a time, about 13 ms, while Mimi has to collect a full 80 ms frame before it can produce a token.

For a real-time voice agent, I would look at frame length, lookahead and buffering before comparing sound quality, because all three come straight out of your latency budget. Frame length also sets the pace for the model behind the codec: at 12.5 Hz it has 80 ms to finish each step, and at 75 Hz it has 13. The codec's own compute can be small: on a Mac's CPU, Mimi encoded a 5.5-second clip in about 0.12 seconds and decoded it in about the same.

---

## The Quantizer: From Vectors to Tokens

The encoder gives us vectors made of decimals, and those are expensive to store. The quantizer replaces each vector with the closest entry from a learned list called a **codebook**, and we store only the position in that list.

$$k = \arg\min_{j} \|\mathbf{z} - \mathbf{c}_j\|^2$$

where:
- $\mathbf{z}$ is the vector from the encoder
- $\mathbf{c}_j$ is entry number $j$ in the codebook
- $k$ is the token we keep

A codebook with 1,024 entries needs 10 bits per token, since $2^{10} = 1024$. Multiply that by how many tokens you keep each second and you have the bitrate:

$$\text{bitrate} = \text{frame rate} \times \text{codebooks} \times \log_2(\text{codebook size})$$

```python
from math import log2

def bitrate_kbps(frame_rate, codebooks, codebook_size):
    return frame_rate * codebooks * log2(codebook_size) / 1000

print(bitrate_kbps(75, 8, 1024))     # EnCodec with 8 codebooks: 6.0
print(bitrate_kbps(12.5, 8, 2048))   # Mimi with 8 codebooks:    1.1
print(bitrate_kbps(50, 1, 65536))    # NeuCodec:                 0.8
```

For codecs that use a fixed frame rate and equal codebooks, those three numbers tell you the cost. SNAC and Qwen3-TTS need one more step, since their codebooks differ in speed or size and have to be added up one by one.

### One Codebook Is Rarely Enough

Say we want EnCodec at 6 kbps with a single codebook. At 75 frames a second that is 80 bits a frame, which means a codebook with $2^{80}$ entries. No computer can store that.

The way around it is to spend those bits across several smaller choices, and codecs differ a lot in how they arrange them.

![Four ways to lay out tokens over the same stretch of time. Each block is one token.](/figures/neural-audio-codecs/token-layouts.svg)

1. **Residual (RVQ).** The first codebook makes a rough guess. The second encodes what the first one missed, and so on. Eight codebooks of 1,024 entries give you those 80 bits. SoundStream, EnCodec, DAC and Mimi all use it. The [RVQ post](/blog/neural-audio-codec-rvq) goes through the maths.

2. **Multi-scale.** RVQ, but the first codebooks run slower than the later ones. [SNAC](https://arxiv.org/abs/2410.14411) runs its three codebooks at about 12, 23 and 47 Hz. Parts of the sound that change slowly can live in the slow rows, and fine detail goes in the fast ones.

3. **Grouped.** Split the vector into parts and quantize each part on its own. [HiFi-Codec](https://arxiv.org/abs/2305.02765) splits into groups and runs RVQ inside each one. [Liquid's codec](https://huggingface.co/LiquidAI/Liquid-Codec) keeps its groups fully independent, so a model can predict every token in a frame at the same time.

4. **Single codebook.** One larger codebook and one token per frame. [WavTokenizer](https://arxiv.org/abs/2408.16532), [BigCodec](https://arxiv.org/abs/2409.05377) and [NeuCodec](https://arxiv.org/abs/2509.09550) do this. It is the simplest for a language model, and the hardest on the decoder.

### Training Through a Lookup

Picking the nearest entry has no useful gradient, so training would stop at the quantizer. The usual fix is the **straight-through estimator**: use the quantized vector going forward, and pretend the step never happened going backward.

```python
# PyTorch: forward gives z_q, backward copies the gradient straight to z
z_q = z + (z_q - z).detach()
```

A second term, the **commitment loss**, keeps the encoder close to the entries it picks:

$$\mathcal{L}_{\text{commit}} = \|\mathbf{z} - \text{sg}[\mathbf{z}_q]\|^2$$

where $\text{sg}$ means "stop gradient", so only the encoder moves. Both ideas come from [VQ-VAE](https://arxiv.org/abs/1711.00937).

### Codebook Collapse

A bigger codebook should mean more detail, but only if the model uses it. When WavTokenizer was trained with 16,384 entries, it ended up using 27% of them. At 4,096 it used all of them.

![How much of the codebook WavTokenizer used at each size. Data from the WavTokenizer paper.](/figures/neural-audio-codecs/codebook-use.svg)

The common fixes:

- **Replace dead entries.** EnCodec swaps unused entries for vectors from the current batch.
- **Look up in a small space.** [DAC](https://arxiv.org/abs/2306.06546) projects the vector down to 8 dimensions and normalises it before searching, so entries are easier to reach.
- **Do not learn a codebook at all.** This is what FSQ does, below.

### Finite Scalar Quantization

[FSQ](https://arxiv.org/abs/2309.15505) squashes the vector down to a few numbers, limits the range of each one, and rounds it. Every combination of rounded values is a token.

![Both panels show the same made-up points. VQ learns where its entries go, FSQ uses a fixed grid.](/figures/neural-audio-codecs/vq-fsq.svg)

NanoCodec rounds four numbers to 8, 7, 6 and 6 levels, which gives $8 \times 7 \times 6 \times 6 = 2{,}016$ possible tokens.

```python
import numpy as np

levels = np.array([8, 7, 6, 6])

def fsq(z):
    """Four numbers in, one token and the rounded vector out."""
    squashed = (np.tanh(z) + 1) / 2 * (levels - 1)   # 0 to level - 1
    digits = np.round(squashed).astype(int)
    place = np.cumprod([1, *levels[:-1]])            # 1, 8, 56, 336
    token = int((digits * place).sum())
    return token, digits / (levels - 1) * 2 - 1

print(fsq(np.array([0.3, -1.2, 0.0, 2.0])))
```

There is no codebook to learn, so there is nothing to collapse and no commitment loss. The NeuCodec authors also found that FSQ tokens survive random bit errors far better than RVQ tokens do.

### Quantizer Dropout

If you use a random number of codebooks for each training example, the decoder learns to work with any number of them, and one model covers many bitrates. This is how EnCodec goes from 1.5 to 24 kbps without retraining. The DAC authors found that it also hurts quality when all codebooks are on, so they apply it to only some of the training examples.

---

## The Decoder and Its Losses

The decoder is usually the encoder in reverse: upsampling layers that bring 12.5 or 75 frames a second back up to 24,000 samples. Many borrow from vocoders. [NanoCodec](https://arxiv.org/abs/2508.05835) uses a [HiFi-GAN](https://arxiv.org/abs/2010.05646) decoder, and NeuCodec uses a [Vocos](https://arxiv.org/abs/2306.00814) head that predicts a spectrogram and inverts it.

Choosing what to train it on is harder. A model scored only on matching samples tends to average over the details it is unsure about, and the speech comes out muffled, so codecs mix several losses. EnCodec's version looks like this:

$$\mathcal{L} = \lambda_t \ell_t + \lambda_f \ell_f + \lambda_g \ell_g + \lambda_{feat} \ell_{feat} + \lambda_w \ell_w$$

where:
- $\ell_t$ compares the waveforms directly
- $\ell_f$ compares mel spectrograms at several scales
- $\ell_g$ is the adversarial loss, from discriminators trained to tell real audio from decoded audio
- $\ell_{feat}$ compares what the discriminator sees inside for both
- $\ell_w$ is the commitment loss

The adversarial part does most of the work of making the output sound crisp. It rewards audio that a discriminator cannot tell from a real recording, even where the samples do not line up with the original. Mimi went as far as dropping the reconstruction losses and keeping only the adversarial ones, with a result we will come back to under metrics.

---

## Semantic and Acoustic Tokens

A codec trained only to rebuild sound packs its tokens with whatever helps, including room noise and the microphone. That is fine for compression. A language model is better served by tokens that track **what was said**, with the rest kept separate. [AudioLM](https://arxiv.org/abs/2209.03143) made the split popular:

- **Semantic tokens** carry the content, such as phonemes and words
- **Acoustic tokens** carry the voice, the emotion and the room

AudioLM used two separate models for this, and newer codecs do both at once. In Mimi, the first codebook is trained to match features from [WavLM](https://arxiv.org/abs/2110.13900), a model that learned the structure of speech from unlabelled recordings. The other seven handle the sound.

![Mimi's split quantizer. WavLM teaches the semantic codebook during training and is not needed after that.](/figures/neural-audio-codecs/split-quantizer.svg)

The two run side by side because the goals conflict. In the Mimi paper, pushing meaning into a normal RVQ lowered the sound quality, and splitting the two raised the listening score from 57.8 to 64.0.

How separate are they in practice? To find out, I took six clips from three speakers, replaced one codebook at a time with random tokens, and decoded the result.

![PESQ after replacing one Mimi codebook with random tokens. Mean of six LibriTTS clips from three speakers. PESQ starts at about 1, so the axis does too.](/figures/neural-audio-codecs/scrambled.svg)

In an ordinary RVQ, codebook 1 would matter most. Here, scrambling it took PESQ from 2.23 to 2.03, about the same as scrambling the last one. Codebook 2 is the one that breaks everything: PESQ falls to 1.05, close to the bottom of the scale, and STOI, which estimates how understandable speech is, goes from 0.92 to 0.29. It is the first acoustic codebook, so the other six are corrections to something that is no longer there. After it, the damage shrinks step by step, which is RVQ behaving as expected.

If you are setting loss weights for a model that predicts Mimi tokens, this is worth knowing. Getting the semantic codebook right tells you very little about how the output will sound.

Other codecs split meaning from sound in different ways:

- [SpeechTokenizer](https://arxiv.org/abs/2308.16692) teaches the first RVQ codebook with HuBERT features
- [X-Codec](https://arxiv.org/abs/2408.17175) feeds semantic features in before the quantizer
- [FACodec](https://arxiv.org/abs/2403.03100) splits speech into content, prosody, timbre and detail, each with its own place
- [LongCat](https://arxiv.org/abs/2510.15227) pairs one semantic codebook with up to three acoustic ones
- [MOSS](https://arxiv.org/abs/2602.10934) trains the codec alongside an audio-to-text task, so meaning has to survive

## Why Language Models Care About Token Rate

For a model that generates speech, **tokens per second** usually matters more than bitrate. A model that writes one token at a time runs once per token, and longer sequences also cost more memory and attention.

![Tokens needed for one second of audio. For a model that writes one token at a time, this is the speed limit.](/figures/neural-audio-codecs/tokens-per-second.svg)

For a ten-second reply, EnCodec at 6 kbps needs 6,000 tokens. Mimi with 8 codebooks needs 1,000, and NeuCodec needs 500.

There are ways to avoid writing them one by one. [MusicGen](https://arxiv.org/abs/2306.05284) made the **delay pattern** popular: shift each codebook one step later than the one above it, and predict one token from each codebook at every step.

![Four frames with four codebooks. Written one by one they take 16 steps. Shifted, they take 7.](/figures/neural-audio-codecs/delay-pattern.svg)

This keeps the order that RVQ needs, since codebook 2 for a frame is only predicted after codebook 1 for that frame. Moshi goes another way: a big transformer runs once per frame, and a small one writes the codebooks inside that frame.

### Fine Codebooks Are Hard to Predict

Token rate is only half the cost. The later RVQ codebooks hold what was left over after everything before them, so they look close to noise and are hard to learn.

I ran into this with my [duplex model](/blog/shrinking-full-duplex-speech). The text was coherent and the speech had the right rhythm, but the audio was garbled and the overall loss did not say why. Logging the loss for each codebook did. These are from a run that was deliberately overfitting 32 dialogs, where every number should head towards zero:

| Mimi codebook | Loss at step 20 | Loss at step 1,500 |
|---|---|---|
| 1 (semantic) | 0.45 | 0.29 |
| 2 | 3.31 | 1.25 |
| 5 | 4.64 | 2.04 |
| 8 | 5.43 | 3.21 |

The model had nearly solved the semantic codebook and was still struggling with the rest. Put that next to the scrambling test, where codebook 2 carries most of the sound, and garbled audio is what you would expect. If you train on RVQ tokens, log the loss per codebook from the first run.

---

## Hear It Yourself

Here is one line from *Alice's Adventures in Wonderland* run through three codecs.

<audio title="Original" note="384 kbps" src="https://huggingface.co/datasets/edwixx/s2s-blog-assets/resolve/main/audio/neural-audio-codecs/original.wav"></audio>

<audio title="Mimi, 1 codebook" note="0.14 kbps" src="https://huggingface.co/datasets/edwixx/s2s-blog-assets/resolve/main/audio/neural-audio-codecs/mimi-1.wav"></audio>

<audio title="Mimi, 8 codebooks" note="1.1 kbps" src="https://huggingface.co/datasets/edwixx/s2s-blog-assets/resolve/main/audio/neural-audio-codecs/mimi-8.wav"></audio>

<audio title="Mimi, 32 codebooks" note="4.4 kbps" src="https://huggingface.co/datasets/edwixx/s2s-blog-assets/resolve/main/audio/neural-audio-codecs/mimi-32.wav"></audio>

<audio title="SNAC" note="0.98 kbps" src="https://huggingface.co/datasets/edwixx/s2s-blog-assets/resolve/main/audio/neural-audio-codecs/snac.wav"></audio>

<audio title="EnCodec, 2 codebooks" note="1.5 kbps" src="https://huggingface.co/datasets/edwixx/s2s-blog-assets/resolve/main/audio/neural-audio-codecs/encodec-1.5.wav"></audio>

<audio title="EnCodec, 8 codebooks" note="6 kbps" src="https://huggingface.co/datasets/edwixx/s2s-blog-assets/resolve/main/audio/neural-audio-codecs/encodec-6.wav"></audio>

*Clip from [LibriTTS](https://www.openslr.org/60/), CC BY 4.0, re-encoded by each codec.*

You can see the difference too. These are spectrograms: time runs left to right, pitch runs bottom to top, and darker means louder.

![The same line as spectrograms. With one codebook, Mimi gives a smear with no pauses in it. Eight bring back the words, the gaps and the fine stripes of a voice.](/figures/neural-audio-codecs/spectrograms.svg)

Listen for the silence in the one-codebook version, or the lack of it. In the quietest parts of the original, Mimi with one codebook sits at about -28 dB where the recording is at -55 dB, nearly as loud as its speech. Add the second codebook and the pauses come back, which fits the scrambling result above.

Quality keeps rising as you add more:

![PESQ score on this one clip as bitrate goes up. Each dot on a line adds more codebooks to the same model.](/figures/neural-audio-codecs/clip-quality.svg)

Every dot on a line costs twice the bits of the one before it, and Mimi stays ahead of EnCodec at matching bitrates. This is a single clip, so treat it as a demo and not a benchmark.

---

## Measuring a Codec

These are the metrics you will meet in papers:

| Metric | What it checks | Better |
|---|---|---|
| PESQ | Predicted speech quality against the original, roughly 1 to 4.6 | Higher |
| STOI | How easy it is to understand, 0 to 1 | Higher |
| Mel distance | Gap between the two spectrograms | Lower |
| Speaker similarity | Whether it is still the same voice | Higher |
| WER | Whether speech recognition still gets the words right | Lower |
| MUSHRA | People listen and score it, 0 to 100 | Higher |

None of the automatic ones can be trusted alone. The Mimi team trained two versions of the same codec, one with the usual mix of losses and one with only the adversarial losses:

| Version | ViSQOL (automatic) | MUSHRA (people) |
|---|---|---|
| Usual mix of losses | 2.82 | 58.8 |
| Adversarial losses only | 1.84 | 81.0 |

ViSQOL ranked the second version well below the first, and listeners preferred it by more than 20 points. Metrics are good for catching regressions. Picking a winner still takes listening.

## The Benchmark

[codec.audio](https://codec.audio/codecs) runs many open codecs on the same speech and lets you listen to every output. Its test set is VoxLingua107, real recordings in many languages with plenty of noise.

![Quality against bitrate. Lines join settings of the same model, grey dots are codecs with one setting. Data from codec.audio, read on 20 December 2026.](/figures/neural-audio-codecs/benchmark.svg)

Every line goes up and to the right, so more bits still buy more quality within a model. MOSS leads at every bitrate it runs at, though codec.audio counts about 2.1 billion parameters for it. MOSS-Nano gets by with 22 million and roughly matches Mimi, so size is not the whole story.

FACodec looks poor for its bitrate here, but it was built to separate voice from content, and PESQ gives no credit for that.

> **NOTE:** PESQ compares against the original recording. If the original is noisy and a codec cleans it up, PESQ calls that a mistake. Read these numbers next to the audio samples.

---

## The Codecs, Their Papers and Their Code

![Codecs by year, sorted by the problem each one mainly went after. Most touch more than one.](/figures/neural-audio-codecs/map.svg)

Tokens are written as frames per second × codebooks.

| Codec | Tokens | kbps | Audio | Known for | Links |
|---|---|---|---|---|---|
| SoundStream (2021) | 75 × up to 24 | 3 to 18 | 24 kHz | Set the pattern: RVQ, end to end | [Paper](https://arxiv.org/abs/2107.03312) |
| EnCodec (2022) | 75 × 2 to 32 | 1.5 to 24 | 24 kHz | The default baseline | [Paper](https://arxiv.org/abs/2210.13438) · [Code](https://github.com/facebookresearch/encodec) |
| DAC (2023) | 86 × 9 | 7.75 | 44.1 kHz | High quality for speech, music and sound | [Paper](https://arxiv.org/abs/2306.06546) · [Code](https://github.com/descriptinc/descript-audio-codec) |
| SpeechTokenizer (2023) | 50 × 8 | 4 | 16 kHz | Meaning in the first codebook | [Paper](https://arxiv.org/abs/2308.16692) · [Code](https://github.com/ZhangXInFD/SpeechTokenizer) |
| FACodec (2024) | 80 × 6 | 4.8 | 16 kHz | Splits content, prosody and timbre | [Paper](https://arxiv.org/abs/2403.03100) · [Model](https://huggingface.co/amphion/naturalspeech3_facodec) |
| X-Codec (2024) | see repo | varies | 16 kHz | Semantic features before the quantizer | [Paper](https://arxiv.org/abs/2408.17175) · [Code](https://github.com/zhenye234/xcodec) |
| WavTokenizer (2024) | 40 or 75 × 1 | 0.48 or 0.9 | 24 kHz | One codebook for all audio | [Paper](https://arxiv.org/abs/2408.16532) · [Code](https://github.com/jishengpeng/WavTokenizer) |
| BigCodec (2024) | 80 × 1 | 1.04 | 16 kHz | One codebook, large model | [Paper](https://arxiv.org/abs/2409.05377) · [Code](https://github.com/Aria-K-Alethia/BigCodec) |
| Mimi (2024) | 12.5 × 8 | 1.1 | 24 kHz | Streaming, with a semantic codebook | [Paper](https://arxiv.org/abs/2410.00037) · [Code](https://github.com/kyutai-labs/moshi) · [Model](https://huggingface.co/kyutai/mimi) |
| SNAC (2024) | 12 + 23 + 47 | 0.98 | 24 kHz | Codebooks at different speeds | [Paper](https://arxiv.org/abs/2410.14411) · [Code](https://github.com/hubertsiuzdak/snac) |
| NanoCodec (2025) | 21.5 × 8 | 1.89 | 22.05 kHz | Grouped FSQ with a causal decoder | [Paper](https://arxiv.org/abs/2508.05835) · [Model](https://huggingface.co/nvidia/nemo-nano-codec-22khz-1.89kbps-21.5fps) |
| NeuCodec (2025) | 50 × 1 | 0.8 | 24 kHz out | FSQ with 65,536 tokens | [Paper](https://arxiv.org/abs/2509.09550) · [Code](https://github.com/neuphonic/neucodec) |
| LongCat (2025) | 16.67 × 2 to 4 | 0.43 to 0.87 | 24 kHz out | Very low bitrate | [Paper](https://arxiv.org/abs/2510.15227) · [Code](https://github.com/meituan-longcat/LongCat-Audio-Codec) |
| Qwen3-TTS (2026) | 12.5 × 16 | 2.21 | 24 kHz | Streaming, made for Qwen's own TTS | [Paper](https://arxiv.org/abs/2601.15621) · [Code](https://github.com/QwenLM/Qwen3-TTS) |
| MOSS (2026) | 12.5 × 1 to 32 | 0.125 to 4 | 24 kHz | All transformer, very large | [Paper](https://arxiv.org/abs/2602.10934) · [Code](https://github.com/OpenMOSS/MOSS-Audio-Tokenizer) |
| Liquid | 12.5 × 12 | 1.65 | 24 kHz | Causal, codebooks predicted in parallel | [Model](https://huggingface.co/LiquidAI/Liquid-Codec) |

Check the licence on the model page before you ship anything. The code and the weights do not always share one.

## Choosing One

It depends on what you are building:

- **A live voice agent.** Pick something causal with a low frame rate: Mimi or the Qwen3-TTS tokenizer.
- **A text-to-speech model on top of an LLM.** One token per frame keeps things simple: NeuCodec or BigCodec. SNAC is a good middle ground.
- **Music or general sound.** DAC at 44.1 kHz. Most of the others are tuned for speech.
- **Voice conversion.** FACodec, since it already separates the speaker from the words.
- **Learning how this works.** EnCodec. The code is short enough to read, and most papers compare against it.

Whatever you pick, encode and decode your own audio first and listen to it. The codec's reconstruction is the ceiling for any model that speaks through it.

Keep that round trip around as a test, too. When my duplex model came out garbled, decoding the stored training tokens straight through Mimi gave clean speech, which ruled out the data pipeline without a training run. I did it after my second run. It should have come before the first.

## Run One Yourself

Here is Mimi through the `transformers` library:

```python
# pip install torch transformers soundfile
import soundfile as sf
import torch
from transformers import MimiModel

audio, rate = sf.read("voice.wav", dtype="float32")   # 24 kHz, mono
assert rate == 24000 and audio.ndim == 1

codec = MimiModel.from_pretrained("kyutai/mimi").eval()
with torch.no_grad():
    codes = codec.encode(torch.tensor(audio)[None, None], num_quantizers=8).audio_codes
    rebuilt = codec.decode(codes).audio_values

print(codes.shape)   # (batch, codebooks, frames)
sf.write("rebuilt.wav", rebuilt[0, 0].numpy(), rate)
```

Try `num_quantizers=1`, then 2, then 4, and listen to what each one adds.

## Where to Go Next

If you want to read the papers, this order works well:

1. **VQ-VAE**, for the idea of learning discrete codes
2. **SoundStream**, for the full codec
3. **EnCodec**, for the losses and the engineering
4. **DAC**, for what goes wrong with codebooks and how to fix it
5. **AudioLM**, for why language models want two kinds of tokens
6. **Moshi**, for how all of it fits inside a real-time system

---

## References

1. **van den Oord, A., Vinyals, O., & Kavukcuoglu, K.** (2017). *Neural Discrete Representation Learning*. [arXiv:1711.00937](https://arxiv.org/abs/1711.00937)

2. **Zeghidour, N., et al.** (2021). *SoundStream: An End-to-End Neural Audio Codec*. [arXiv:2107.03312](https://arxiv.org/abs/2107.03312)

3. **Défossez, A., et al.** (2022). *High Fidelity Neural Audio Compression*. [arXiv:2210.13438](https://arxiv.org/abs/2210.13438)

4. **Borsos, Z., et al.** (2022). *AudioLM: a Language Modeling Approach to Audio Generation*. [arXiv:2209.03143](https://arxiv.org/abs/2209.03143)

5. **Kumar, R., et al.** (2023). *High-Fidelity Audio Compression with Improved RVQGAN*. [arXiv:2306.06546](https://arxiv.org/abs/2306.06546)

6. **Mentzer, F., et al.** (2023). *Finite Scalar Quantization: VQ-VAE Made Simple*. [arXiv:2309.15505](https://arxiv.org/abs/2309.15505)

7. **Copet, J., et al.** (2023). *Simple and Controllable Music Generation*. [arXiv:2306.05284](https://arxiv.org/abs/2306.05284)

8. **Ji, S., et al.** (2024). *WavTokenizer: an Efficient Acoustic Discrete Codec Tokenizer for Audio Language Modeling*. [arXiv:2408.16532](https://arxiv.org/abs/2408.16532)

9. **Défossez, A., et al.** (2024). *Moshi: a speech-text foundation model for real-time dialogue*. [arXiv:2410.00037](https://arxiv.org/abs/2410.00037)

10. **Siuzdak, H., Grötschla, F., & Lanzendörfer, L. A.** (2024). *SNAC: Multi-Scale Neural Audio Codec*. [arXiv:2410.14411](https://arxiv.org/abs/2410.14411)

11. **Sillwood Technologies.** *codec.audio: neural audio codec comparison*. [codec.audio](https://codec.audio/codecs)

12. **Zen, H., et al.** (2019). *LibriTTS: A Corpus Derived from LibriSpeech for Text-to-Speech*. [arXiv:1904.02882](https://arxiv.org/abs/1904.02882)
