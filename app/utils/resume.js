// The resume. The PDF on Google Drive has the same text, so update both together.
export const RESUME_PDF = 'https://drive.google.com/uc?export=download&id=11PAI9DTdlqDPHTIP5WzOGTDWdn9w0hPG'

export const skills = [
  ['Programming', 'Python, C, Go, TypeScript'],
  ['ML/AI', 'PyTorch, Hugging Face Transformers, Diffusers'],
  ['GPU Programming', 'Apple Metal, Triton, HipKittens'],
  ['Inference & Serving', 'vLLM, vLLM-Omni, SGLang, KTransformers'],
  ['Systems/Tools', 'Git, Docker, GitHub Actions, Redis, Celery, MLflow, Weights & Biases, GCP'],
]

export const experience = [
  {
    title: 'Senior AI Engineer',
    place: 'Gnani.ai',
    when: 'Oct 2026 – Present',
    points: [
      'Work on the TTS team on Timbre v3.0, Gnani’s text-to-speech model for Indian languages, running continued pretraining (CPT) and training experiments.',
      'Timbre v3.0 ranks #1 for content creation and top 5 overall for Indian English on Voice Arena, #6 for Hindi on Voice of India, and is the voice in the top-scoring Hindi pipeline on Humyn Labs’ BRIDGE Voice (December 2026).',
      'Build internal tooling for automated speech evaluation, with suites covering spoofing detection, voice activity detection (VAD), and ASR.',
    ],
  },
  {
    title: 'Machine Learning Engineer',
    place: 'ModelsLab',
    when: 'Apr 2024 – Oct 2026',
    points: [
      'Built a streaming voice agent pipeline (NVIDIA Parakeet ASR → Liquid LFM 2.5 1.2B on vLLM → Qwen TTS) with a LangChain + ChromaDB RAG layer; overlapped ASR, LLM token streaming, and chunked TTS synthesis to reach ~1s end-to-end latency in production settings.',
      'Owned the full training workflow for a 23-language TTS deployment: sourced and curated 14,000+ hours of Indic speech across 9 languages, built cleaning/normalization and Devanagari + multi-script tokenization pipelines, fine-tuned XTTSv2 (GPT-2 backbone + HiFi-GAN vocoder), and shipped batch inference for the resulting models.',
      'Reduced generation latency 60% using Sage attention and TeaCache; implemented lazy model loading and GPU autoscaling, cutting cold-start time 35%; rebuilt deployment images as multi-stage Docker builds so a new GPU instance goes from provisioned to serving in about an hour instead of several.',
      'Designed containerized microservices (API endpoints + async task workers) serving TTS/ASR and generative-audio models across a distributed multi-GPU fleet at 100k+ daily requests and 99% uptime; owned monitoring, incident response, and model release rollouts.',
      'Replaced a fully manual documentation process with auto-generated API docs; shipped client SDKs in five languages (Python, Go, TypeScript, Dart, PHP) with CI/CD release pipelines.',
    ],
  },
  {
    title: 'Python Developer Intern',
    place: 'CKMVigil Technologies',
    when: 'Jan 2022 – Mar 2023',
    points: [
      'Owned a dental X-ray diagnosis pipeline end-to-end: data collection, labelling and verification, CNN/OpenCV ROI extraction, training a TensorFlow disease-classification model (caries, granulomas, cysts) to 86% accuracy on 17,000 scans, and serving it for clinical use.',
    ],
  },
]

export const projects = [
  { title: 'Halo Voice 1.1B', desc: 'Built an open realtime voice model that combines speech recognition, 8-way turn detection, and a conversational language model in one 1.11B-parameter checkpoint; 2.68% WER on LibriSpeech test-clean, with 4-bit and 8-bit versions for Apple Silicon.', link: 'https://huggingface.co/edwixx/halo-1.1b', source: 'Hugging Face' },
  { title: 'Rápido TTS', desc: 'Trained a 21M-parameter Brazilian Portuguese text-to-speech model from scratch; 48 kHz audio at 76× real time on one GPU, with first audio in 129 ms.', link: 'https://huggingface.co/edwixx/rapido-tts', source: 'Hugging Face' },
  { title: 'Moshi-Style Full-Duplex Speech Model', desc: 'Trained a 600M-parameter Moshi-style full-duplex speech-to-speech model on a weekend compute budget; published a technical deep-dive on the data pipeline, tokenization, training recipe, and honest evals.', link: '/blog/shrinking-full-duplex-speech', source: 'Blog' },
  { title: 'Monet – Voice Agent Framework', desc: 'Built a high-performance, minimalist voice agent framework on a frame-based pipeline architecture (Silero VAD → Nemotron ASR → Liquid LFM-1.2B → Magpie TTS) with WebSocket streaming, FastAPI integration, and configurable local-GPU or remote-server deployment. MIT-licensed.', link: 'https://github.com/anurag12-webster/monet', source: 'GitHub' },
  { title: 'DiffusionGemma 26B A4B HERETIC – First Abliteration of a Diffusion MoE LLM', desc: 'Produced the first abliteration of Google’s DiffusionGemma 26B A4B-it (diffusion-based MoE) by patching the heretic tool (directional ablation + LoRA + Optuna TPE) for non-autoregressive MoE models: expert-granular ablation across 128 expert slices, weight-tying fixes, and custom hidden-state capture; published weights and a full write-up.', link: 'https://huggingface.co/edwixx/diffusiongemma-26B-A4B-it-HERETIC-Uncensored', source: 'Hugging Face' },
  { title: 'Enigma-DSL – Python DSL for Apple Metal GPU Kernels', desc: 'Contributor to an open-source Python → MLIR → Metal GPU-kernel DSL: implemented the profiler, fixed CI test failures, and authored example/showcase kernels benchmarked across Apple Silicon.', link: 'https://github.com/Klyne-org/Enigma-DSL', source: 'GitHub' },
]

export const models = [
  { title: 'MiraTTS Hindi', desc: 'Qwen2-based Hindi text-to-speech model for natural Hindi voice synthesis.', link: 'https://huggingface.co/edwixx/miraTTS-hindi', source: 'Hugging Face' },
  { title: 'Fish Speech Hindi LoRA', desc: 'Dual-AR LoRA adapter bringing Hindi support to the Fish Speech TTS family.', link: 'https://huggingface.co/edwixx/fish_speech_hindi_lora', source: 'Hugging Face' },
  { title: 'OmniVoice BR-PT v1.5', desc: 'Brazilian Portuguese TTS model, trained on my own published BR-PT corpus.', link: 'https://huggingface.co/edwixx/omnivoice-brpt-v15', source: 'Hugging Face' },
  { title: 'Whisper Large Hebrew fine-tune', desc: 'Improved Hebrew speech recognition over base Whisper Large.', link: 'https://huggingface.co/edwixx/whisper-large-hebrew-finetune', source: 'Hugging Face' },
  { title: 'Qwen3-8B Triton', desc: 'Open-weights model fine-tuned to generate Triton GPU kernel code.', link: 'https://huggingface.co/edwixx/qwen3-8b-triton', source: 'Hugging Face' },
]

export const resumeDatasets = [
  { title: 'Brazilian Portuguese TTS corpus', link: 'https://huggingface.co/datasets/edwixx/brazilian-portuguese-TTS' },
  { title: 'Speech Dataset International', note: 'multilingual speech', link: 'https://huggingface.co/datasets/edwixx/Speech-Dataset-International' },
  { title: 'Triton Kernel Code', note: 'used to train Qwen3-8B Triton', link: 'https://huggingface.co/datasets/edwixx/triton-code-dataset' },
]

export const openSource = [
  { title: 'vLLM-Omni – DiffusionResultPump crash fix', desc: 'Root-caused a race condition in the diffusion result-pump thread where concurrently cancelled futures raised an uncaught InvalidStateError, permanently deadlocking the engine; hardened future resolution and added regression tests for the concurrency scenario.', link: 'https://github.com/vllm-project/vllm-omni/pull/5983', source: 'Merged PR #5983' },
  { title: 'vLLM-Omni – Native duplex session bugfix', desc: 'Fixed session.update instruction changes silently failing on locked native duplex (speech-to-speech) sessions; sessions now return an explicit error once the native context locks, duplex mode is immutable post-creation, and the paths are covered by tests.', link: 'https://github.com/vllm-project/vllm-omni/pull/6318', source: 'Merged PR #6318' },
  { title: 'agno – ModelsLab SFX tool', desc: 'Contributed ModelsLab’s sound-effects generation API to the agno agent framework as a first-class tool, with configuration and documentation.', link: 'https://github.com/agno-agi/agno/pull/4361', source: 'Merged PR #4361' },
  { title: 'Enigma-DSL / Enigma-Dialect – Tooling & release automation', desc: 'Implemented the profiler and fixed CI failures for the Python → MLIR → Apple Metal GPU-kernel DSL; updated supported Python versions and automated the release workflow for its MLIR dialect package.', link: 'https://github.com/Klyne-org/Enigma-DSL', source: 'Merged PRs #26, #23, #8, #7' },
]

export const articles = [
  { title: 'Shrinking Full-Duplex Speech: Training a 600M Moshi-Style Model on a Weekend Budget', desc: 'End-to-end walkthrough of training a small full-duplex speech-to-speech model: data pipeline, tokenization, training recipe, and honest evaluation of what worked and what did not.', link: '/blog/shrinking-full-duplex-speech', source: 'Article' },
  { title: 'Teaching Models to Write Kernels: Dataset, Training, and Honest Results', desc: 'How I built a Triton kernel-code dataset and fine-tuned Qwen3-8B on it, with candid results on where LLM-generated GPU kernels succeed and fail.', link: '/blog/teaching-models-to-write-kernels', source: 'Article' },
  { title: 'Refusal Is a Direction: The Geometry of Safety Training in Diffusion Language Models', desc: 'Analysis of how refusal behavior is encoded in a diffusion MoE LLM’s activation space, based on my expert-granular ablation work on DiffusionGemma 26B.', link: '/blog/abliterating-a-diffusion-llm', source: 'Article' },
]

export const education = [
  { title: 'B.Tech, AI & Data Science', place: 'Chhatrapati Shahu College of Engineering', when: '2021 – 2024', note: 'CGPA 8.4/10' },
  { title: 'Diploma, Computer Engineering', place: 'Ashok Polytechnic', when: '2018 – 2021', note: 'CGPA 8.8/10' },
]
