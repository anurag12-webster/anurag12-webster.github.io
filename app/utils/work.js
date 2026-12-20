// Published work, shown on /work and counted on the home page.
export const staticModels = [
  {
    id: 'edwixx/halo-1.1b',
    title: 'Halo Voice 1.1B',
    desc: 'Open realtime voice model: speech recognition, turn detection, and conversational replies in one 1.11B-parameter checkpoint.',
    link: 'https://huggingface.co/edwixx/halo-1.1b',
  },
  {
    id: 'edwixx/rapido-tts',
    title: 'Rápido TTS',
    desc: 'Tiny, fast Brazilian Portuguese text-to-speech: 21M parameters, trained from scratch, 48 kHz audio, and fully offline on a GPU or CPU.',
    link: 'https://huggingface.co/edwixx/rapido-tts',
  },
  {
    id: 'edwixx/diffusiongemma-26B-A4B-it-HERETIC-Uncensored',
    title: 'DiffusionGemma 26B A4B IT — HERETIC (Uncensored)',
    desc: 'Abliterated, uncensored fine-tune of Google\'s diffusion_gemma 26B MoE model for text generation.',
    link: 'https://huggingface.co/edwixx/diffusiongemma-26B-A4B-it-HERETIC-Uncensored',
  },
  {
    id: 'edwixx/omnivoice-brpt-v15',
    title: 'OmniVoice BR-PT v1.5',
    desc: 'Brazilian Portuguese text-to-speech checkpoint fine-tuned from k2-fsa/OmniVoice.',
    link: 'https://huggingface.co/edwixx/omnivoice-brpt-v15',
  },
  {
    id: 'edwixx/whisper-large-hebrew-finetune',
    title: 'Whisper Large Hebrew Fine-tune',
    desc: 'Whisper large fine-tuned on Hebrew speech from the Whisper Fine-Tuning Event, trained on google/fleurs.',
    link: 'https://huggingface.co/edwixx/whisper-large-hebrew-finetune',
  },
  {
    id: 'edwixx/miraTTS-hindi',
    title: 'MiraTTS Hindi',
    desc: 'Qwen2-based text-to-speech model fine-tuned for Hindi from YatharthS/MiraTTS.',
    link: 'https://huggingface.co/edwixx/miraTTS-hindi',
  },
  {
    id: 'edwixx/fish_speech_hindi_lora',
    title: 'Fish Speech Hindi LoRA',
    desc: 'LoRA adapter for Fish Speech (dual_ar architecture) adapted for Hindi speech synthesis.',
    link: 'https://huggingface.co/edwixx/fish_speech_hindi_lora',
  },
  {
    id: 'edwixx/qwen3-8b-triton',
    title: 'Qwen3-8B Triton',
    desc: 'Qwen3-8B fine-tune for generating Triton kernel code, trained on English and Chinese data.',
    link: 'https://huggingface.co/edwixx/qwen3-8b-triton',
  },
]

export const datasets = [
  {
    title: 'Triton Kernel Code Dataset',
    desc: 'Triton kernel bodies and CUDA→Triton translation pairs for fine-tuning code models.',
    link: 'https://huggingface.co/datasets/edwixx/triton-code-dataset',
  },
  {
    title: 'Aesthetic Images',
    desc: '7.9k+ filtered high-aesthetic images for diffusion and image-text alignment models.',
    link: 'https://huggingface.co/datasets/edwixx/aesthetic-images',
  },
  {
    title: 'Brazilian Portuguese TTS',
    desc: '≈150 hours of multi-speaker Brazilian Portuguese for text-to-speech synthesis.',
    link: 'https://huggingface.co/datasets/edwixx/brazilian-portuguese-TTS',
  },
  {
    title: 'Obama Voice Sample Dataset',
    desc: '25+ minutes of clean 24kHz speech from public addresses, optimized for RVC training.',
    link: 'https://huggingface.co/datasets/ModelsLab/Obama-Sample-Dataset',
  },
  {
    title: 'Speech Dataset International',
    desc: 'Multilingual speech dataset for TTS and speech synthesis research.',
    link: 'https://huggingface.co/datasets/edwixx/Speech-Dataset-International',
  },
].map(d => ({ ...d, type: 'dataset' }))

export const contributions = [
  {
    title: 'Reject instructions changes on locked native duplex sessions',
    repo: 'vllm-project/vllm-omni',
    desc: 'Bugfix in the speech-to-speech duplex session handling.',
    link: 'https://github.com/vllm-project/vllm-omni/pull/6318',
  },
  {
    title: 'Prevent DiffusionResultPump crash on cancelled futures',
    repo: 'vllm-project/vllm-omni',
    desc: 'Bugfix for a crash when diffusion result futures are cancelled mid-flight.',
    link: 'https://github.com/vllm-project/vllm-omni/pull/5983',
  },
  {
    title: 'Add SFX support to ModelsLabTools',
    repo: 'agno-agi/agno',
    desc: 'Sound-effect generation support for the ModelsLab tools integration.',
    link: 'https://github.com/agno-agi/agno/pull/4361',
  },
  {
    title: 'Enigma profiler v1',
    repo: 'Klyne-org/Enigma-DSL',
    desc: 'First version of a profiler for the Enigma DSL.',
    link: 'https://github.com/Klyne-org/Enigma-DSL/pull/26',
  },
  {
    title: 'Fix Python version for failing CI tests',
    repo: 'Klyne-org/Enigma-DSL',
    desc: 'CI fix to unblock the test suite.',
    link: 'https://github.com/Klyne-org/Enigma-DSL/pull/23',
  },
  {
    title: 'Drop Python 3.10 support, keep 3.11–3.13',
    repo: 'Klyne-org/Enigma-Dialect',
    desc: 'Compatibility cleanup for supported Python versions.',
    link: 'https://github.com/Klyne-org/Enigma-Dialect/pull/8',
  },
  {
    title: 'Add release wheel build workflow',
    repo: 'Klyne-org/Enigma-Dialect',
    desc: 'CI workflow to build and publish release wheels.',
    link: 'https://github.com/Klyne-org/Enigma-Dialect/pull/7',
  },
  {
    title: 'Document English-only language support in README',
    repo: 'MisoLabsAI/MisoTTS',
    desc: 'Docs fix clarifying language support scope.',
    link: 'https://github.com/MisoLabsAI/MisoTTS/pull/9',
  },
].map(c => ({ ...c, type: 'contribution' }))

export const workLabel = type => ({ model: 'Model', dataset: 'Dataset', contribution: 'Contribution' })[type]

export const workSource = item => item.repo ?? 'Hugging Face'
