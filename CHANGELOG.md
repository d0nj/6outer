## [0.9.1](https://github.com/d0nj/9router/compare/v0.9.0...v0.9.1) (2026-12-13)

### Bug Fixes

* **chatgpt:** lock sharing-limit accounts for 1h instead of 300s backoff cap ([b6b6702](https://github.com/d0nj/9router/commit/b6b6702155f9b70deb48216c4e27afbbe40b4a35))

# [0.9.0](https://github.com/d0nj/9router/compare/v0.8.1...v0.9.0) (2026-12-13)

### Features

* **chatgpt:** add gpt-6.3-astra models ([cbdff0d](https://github.com/d0nj/9router/commit/cbdff0df725b6795629ff784d0e41cd8e1cd0882))

## [0.9.2](https://github.com/d0nj/9router/compare/9router-v0.9.1...9router-v0.9.2) (2026-12-13)


### Features

* add Nace Drex provider to the System One lane ([f7f6f5e](https://github.com/d0nj/9router/commit/f7f6f5ed11e6c10f3c7a2a90c4cc6f6fe4859561))
* add v1m System One provider ([0a879c5](https://github.com/d0nj/9router/commit/0a879c5cd34ace9b2c3cabc6884fb6e3502dce5c))
* **agnes:** seed the 2.5/3.0 model ids in the registry ([2310ad4](https://github.com/d0nj/9router/commit/2310ad4b14cd0fab45142cf776684c037d073651))
* **antigravity:** add Claude Sonnet 5.5 and Opus 5.5 support ([a07ed95](https://github.com/d0nj/9router/commit/a07ed95beae8ce295907082220c386e8e7db138b))
* **antigravity:** add Claude Sonnet 5.5 and Opus 5.5 support ([90d2e28](https://github.com/d0nj/9router/commit/90d2e28c03418f771da96cff2598d470f1e1ebc9))
* **antigravity:** add Gemini 4 Hydrogen with long decode and prompt-rejection recovery ([109e481](https://github.com/d0nj/9router/commit/109e4816e38263feedd3d92187ad37ec2410438a))
* **antigravity:** bump IDE version to 2.22.0 ([cff2b1d](https://github.com/d0nj/9router/commit/cff2b1d976528860521781f42c8da468bc49a9e4))
* **antigravity:** lead generation requests with the official identity prompt ([e37cb78](https://github.com/d0nj/9router/commit/e37cb78e16be3d1bf92ad53eeb48b87d5d99b27e))
* **antigravity:** refresh model catalog and update MITM defaults to Gemini 3.8 ([24034f6](https://github.com/d0nj/9router/commit/24034f69c7cc0a3f106c6ead6e24d9d6c7cf24a6))
* **antigravity:** track and display separate Gemini 4 Argon quota ([8a83363](https://github.com/d0nj/9router/commit/8a83363109886d7c4f836ec5c315c6095709cfb6))
* **awsquick:** add AWS Quick to quota tracker ([d92f613](https://github.com/d0nj/9router/commit/d92f613789def7f9df20028ab3eeb9dddd28a896))
* **bedrock:** add AWS Bedrock provider with AWS SSO credential support ([#4157](https://github.com/d0nj/9router/issues/4157)) ([a9d0ad2](https://github.com/d0nj/9router/commit/a9d0ad269f1c904b0e420d95f669b0fff1305912))
* **chatgpt:** add ChatGPT token-sharing provider alongside legacy Codex ([a37d707](https://github.com/d0nj/9router/commit/a37d7078143e38150d2238d7397681afe17a8712))
* **chatgpt:** add gpt-6.3-astra models ([cbdff0d](https://github.com/d0nj/9router/commit/cbdff0df725b6795629ff784d0e41cd8e1cd0882))
* **claude:** add Claude Fable 5.2 and advertise Claude Code 2.1.290 ([10b0afa](https://github.com/d0nj/9router/commit/10b0afa438f24962c6c35a17449515007a23725d)), closes [#5554](https://github.com/d0nj/9router/issues/5554)
* **claude:** add Claude Sonnet 5.5 ([49ba54b](https://github.com/d0nj/9router/commit/49ba54b2baf9190472181272a7efa8edeba66cf4))
* **claude:** forward x-claude-code-session-id on OAuth requests ([6aea387](https://github.com/d0nj/9router/commit/6aea3875ef20ecdd6c4f162f76bf06a31d43bd8a))
* **claude:** live model list via OAuth and auto-updating Claude CLI version ([43bc940](https://github.com/d0nj/9router/commit/43bc940ee93039c90fc80ee86f75ff094d551167))
* **claude:** ride the Claude Code TLS wire to first-party Anthropic ([e7b88b3](https://github.com/d0nj/9router/commit/e7b88b3e486006c311f4d86036a0b3cc4a950d97))
* **cli-tools:** Hermes audio transcription via 9router ([#4763](https://github.com/d0nj/9router/issues/4763)) ([d6431f8](https://github.com/d0nj/9router/commit/d6431f8b7518eab30084940b48b5632b2748c266))
* **cli-tools:** support multiple model profiles for Codex CLI ([0249464](https://github.com/d0nj/9router/commit/0249464d74c98ae35b81645f610e80d5ea5d7041))
* **cli:** add connect command for remote 9router servers ([31704db](https://github.com/d0nj/9router/commit/31704db73e77875dd3509203819275e0e1f60ae7))
* **cline:** expose the cline-free/* tier and price it at zero ([#4334](https://github.com/d0nj/9router/issues/4334)) ([199173f](https://github.com/d0nj/9router/commit/199173fe5878a7b2902d93ae3376afec6dd497f1))
* **clinepass:** add quota tracker for usage-limits dashboard ([5f925cf](https://github.com/d0nj/9router/commit/5f925cf9efcb8d82ea3703aa430a82f541366918))
* **codebuddy-cn:** sync catalog with 2026-09-30 server config ([63de82b](https://github.com/d0nj/9router/commit/63de82b8e5a17f0b87b47bf12fabdab7158dd62e))
* **codebuddy:** parse 6004 rate limit error and extract resetsAtMs ([e706e4f](https://github.com/d0nj/9router/commit/e706e4f26adaae5240069205232db3569f6a103d))
* **codex-image:** add GPT Image 2.6 models ([896ef10](https://github.com/d0nj/9router/commit/896ef10ce63be264b457765015d3a0ed9c9e6872))
* **codex:** add GPT 6.2 Sol and Astra ([374e17b](https://github.com/d0nj/9router/commit/374e17b8f7e234155f7c030e6cbb013e3190cb23))
* **codex:** add GPT-6.1 Sol ([dec820b](https://github.com/d0nj/9router/commit/dec820b97e21d1fe46d80448c66a531110afead1))
* **codex:** add GPT-6.1 Terra ([acb3c08](https://github.com/d0nj/9router/commit/acb3c080ddcafc9e32971af8b8240214b5950952))
* **codex:** align legacy fingerprint with desktop core and remove token-sharing login ([a20e108](https://github.com/d0nj/9router/commit/a20e10812316c478efd1f353ee705241df759538))
* **codex:** expose 1M context variants for GPT-6 and GPT-5.6 ([9f41ee7](https://github.com/d0nj/9router/commit/9f41ee754bbb367058d15a27669dab279f485ddc))
* **codex:** replace legacy OAuth with ChatGPT token-sharing sign-in ([629674b](https://github.com/d0nj/9router/commit/629674be671e84e6a538b8f2260f5dde1dfbf77b))
* **codex:** restore legacy login for backend-api inference, usage and reset credits ([8275b80](https://github.com/d0nj/9router/commit/8275b801d62c4690206054eabdbb7eb8675d2dd6))
* **combos:** add Smart Router (System One) with adaptive session stickiness ([#4975](https://github.com/d0nj/9router/issues/4975)) ([f3f86fd](https://github.com/d0nj/9router/commit/f3f86fdd52f9e9e9538847dddf233293224733d2))
* **combos:** display vision adapter models in an ordered table view ([3e4323e](https://github.com/d0nj/9router/commit/3e4323e2fd139a4cd95aeb91770605f661041850))
* **combos:** search box for the combo list ([9b4ea9e](https://github.com/d0nj/9router/commit/9b4ea9eb697a267babd96ae33c814e86c80a9c64))
* **commandcode:** add google/gemini-4-carbon and claude-fable-5-2 models ([60a1b36](https://github.com/d0nj/9router/commit/60a1b3657b2078f8ec9eac1fde7233242be885eb))
* **commandcode:** add Kimi K3.1 Pro to the model catalog ([a3bdaf6](https://github.com/d0nj/9router/commit/a3bdaf6dd4216e89abf1efa61f0c98dcc984b557))
* **commandcode:** align data bridge with CLI v1.88.5 and add CLI auto-import ([b114fa9](https://github.com/d0nj/9router/commit/b114fa9f6fd50e7b2405fed9b01a09eed3e5cfa2))
* **commandcode:** align request headers with official CLI 1.88.0 ([b1effa0](https://github.com/d0nj/9router/commit/b1effa03c12b76e1df6c6014fe274044f7b46b17))
* **commandcode:** align request headers with official CLI 1.88.0 ([595f7ed](https://github.com/d0nj/9router/commit/595f7ed4b7b64b06e06eb37f5adf836cee2575af))
* **cursor:** resolve Auto (Server Picks) to the account's default agent model ([#4692](https://github.com/d0nj/9router/issues/4692)) ([f6c26d8](https://github.com/d0nj/9router/commit/f6c26d8ea3eb1c35fabc6d33c817116953bd4da9))
* **dashboard:** add Reconnect to refresh an OAuth connection in place ([84b8896](https://github.com/d0nj/9router/commit/84b88962266cd41f7fe8dd3bad2b1c7d53662c63))
* **dashboard:** drop NEW badges in sidebar, mark 9Remote as HOT ([2afa8da](https://github.com/d0nj/9router/commit/2afa8dafd19a8c93568bd5d6b275e1c093e20698))
* **dashboard:** move provider status filter into the header ([5559125](https://github.com/d0nj/9router/commit/5559125abf758b14dc44aed25d4e4144db4a3642))
* **dashboard:** open 9Remote sidebar item directly to website ([2d94d3a](https://github.com/d0nj/9router/commit/2d94d3ab8eac8a509190cda5eca178428b6b0b09))
* **elevenlabs:** add Scribe speech-to-text support ([#4537](https://github.com/d0nj/9router/issues/4537)) ([2f827bc](https://github.com/d0nj/9router/commit/2f827bcf7cf426f76d2ae9f28204a475e7bfc2cf))
* **elevenlabs:** refresh TTS models, live model list, honor the OpenAI voice field ([72ad720](https://github.com/d0nj/9router/commit/72ad720c872558c7de1a070b0c4106bde0a61150))
* **endpoint:** edit API key name and note ([7dc9233](https://github.com/d0nj/9router/commit/7dc923356904702066a4a25460001e37c3d75bc4))
* **endpoint:** per-key usage limits and expiry ([8c6fb55](https://github.com/d0nj/9router/commit/8c6fb55a844c746cb01ddfcf3c682cad8f97c891))
* **gemini:** add Gemini 4 Argon (gemini/vertex/antigravity) ([29fc880](https://github.com/d0nj/9router/commit/29fc880ec090464e4181befff1f65477274d4db7))
* **gemini:** add Gemini 4 Hydrogen support ([22c5dfb](https://github.com/d0nj/9router/commit/22c5dfbccf74488ec835a5b7a4b0fc12a39f197d))
* **glm:** add Z.ai OAuth login to GLM Coding (dual-auth) ([068ce87](https://github.com/d0nj/9router/commit/068ce87d206313861fde0a4c27adb7e10371511c))
* **glm:** send the ZCode client fingerprint and surface the Start Plan trial ([b1bed8b](https://github.com/d0nj/9router/commit/b1bed8bdc4d84191cba19fbca1a9e9472cd05f65))
* **google-ai-plan:** add Google AI Ultra plan provider via Gemini Interactions ([a8dada6](https://github.com/d0nj/9router/commit/a8dada61db952f130bb5e0e9e6b2768a44d2a7c4))
* **google-ai-plan:** re-enable provider and add Flash-Lite capabilities ([d661a58](https://github.com/d0nj/9router/commit/d661a58a3f1976f6890e81eb97eeeccea560fbb0))
* **hermes:** per-profile configuration across API, Dashboard and CLI ([#4660](https://github.com/d0nj/9router/issues/4660)) ([a9c9f68](https://github.com/d0nj/9router/commit/a9c9f68364fa929f9217c58fccabf2ed854a061f))
* **i18n:** translate combos and token-saver UI ([db7fe8b](https://github.com/d0nj/9router/commit/db7fe8b125e9bdad4ee74dbe9890325bc46967f3))
* **image, mitm:** support reference image inputs for Gemini and ensure MITM directory ([#4981](https://github.com/d0nj/9router/issues/4981)) ([161e349](https://github.com/d0nj/9router/commit/161e34939ab878cb79dfdf241a696ec292508af4))
* **keys:** per-API-key access control: restrict a key to selected combos and models ([d8c585f](https://github.com/d0nj/9router/commit/d8c585fb7def1ea674ec23b518af6213585ef5c0))
* **keys:** per-key token quotas and pattern-based model access ([2aa9307](https://github.com/d0nj/9router/commit/2aa9307f5030b563bd2e5aa339847bba9d697533))
* **kiro:** add claude-opus-5.5 models to registry and capabilities ([e78b766](https://github.com/d0nj/9router/commit/e78b766a2095c8cebca185d936b73e3b36250637))
* **kiro:** add CreateResponse (/v1/responses) fallback on 429 USER_REQUEST_RATE_EXCEEDED ([#5631](https://github.com/d0nj/9router/issues/5631)) ([0957919](https://github.com/d0nj/9router/commit/0957919c6674dac59ef8b7c5dfde130bef600b2a))
* **media-providers:** toggle provider connections from cards ([0e7592c](https://github.com/d0nj/9router/commit/0e7592cb8a5fc038dbda3b71ea80ae582cbdc534))
* **minimax-code:** lease auth mode via desktop app named-pipe broker ([85d73bd](https://github.com/d0nj/9router/commit/85d73bd60ebd3950f8a0bc603f4b79a2856cc141))
* **minimax:** discover MiniMax models live and keep their own limits ([bf0ad38](https://github.com/d0nj/9router/commit/bf0ad380ad79bce536ed13fa599b394d1bd54b93))
* **minimax:** support M4 on the direct API-key providers ([7bf4dac](https://github.com/d0nj/9router/commit/7bf4dac6fa21a92e9f165e535b883e051174385b))
* **models:** expose thinking_levels and generate opencode effort variants ([7abc190](https://github.com/d0nj/9router/commit/7abc190d51d43043c5f7ef01e0f989b5d95dc14d))
* **muse:** add Meta Muse provider with OAuth login and model catalog ([2880980](https://github.com/d0nj/9router/commit/288098070906f02d3ce808855514e96c9697a447))
* **muse:** add Muse Wonder 1.0 to the Meta Model API provider ([79628a9](https://github.com/d0nj/9router/commit/79628a9ba5e1870544d0c6a04a7fea86248c031c))
* **nvidia:** add live embedding models and support input_type ([a851a89](https://github.com/d0nj/9router/commit/a851a89c44e623c731140d60a142b25ec05c9248))
* **oauth:** add OpenCode Console sign-in for Go and Zen ([3fd1242](https://github.com/d0nj/9router/commit/3fd1242cead5f0f565717b1e0b069db44cb51d3e))
* **ollama:** add embedding provider adapter and endpoint support ([10cd6c0](https://github.com/d0nj/9router/commit/10cd6c089d6286f0f891efc857c2154094457620))
* **ollama:** support System One decision models (clef, clef-flash) ([bc4a3cc](https://github.com/d0nj/9router/commit/bc4a3cc7342104172a150735b991e11982323e75)), closes [#4731](https://github.com/d0nj/9router/issues/4731)
* **opencode-go:** add Jev System One support ([78b8493](https://github.com/d0nj/9router/commit/78b84935d718c7fdd78c332c7d71c50b784ebebb)), closes [#5908](https://github.com/d0nj/9router/issues/5908)
* **opencode-go:** add Kimi K3.1 Pro ([5cd4a75](https://github.com/d0nj/9router/commit/5cd4a75696a6c4874c1f5412cb7c21e7e05a5100))
* **opencode-go:** add the seven models upstream serves but the registry omits ([#4357](https://github.com/d0nj/9router/issues/4357)) ([dd293d3](https://github.com/d0nj/9router/commit/dd293d3c620e8d7612a2db40f4e534351e1d2b59))
* **provider:** add AWS Quick with OAuth login and Bedrock proxy routing ([e73c3f6](https://github.com/d0nj/9router/commit/e73c3f6280fe48cb85e7f87a6d7ad2c7d3785acb))
* **provider:** add SenseNova provider support ([351b04c](https://github.com/d0nj/9router/commit/351b04cb528d2270a527aba18a4be78fdeadafaa))
* **providers:** add Claude Fable 5.2, Haiku 5.5 and Gemini 4 Carbon ([8aef748](https://github.com/d0nj/9router/commit/8aef7480e53d1dc7f83e35db9c2fad6f8fd63f17))
* **providers:** add four OpenAI-compatible aggregator providers (dahl, atria, agnes, bai) ([06112c1](https://github.com/d0nj/9router/commit/06112c136c1f10b2a007911335036b99cdd0d589))
* **providers:** add MiniMax Code (mcode) credits provider ([85bc33c](https://github.com/d0nj/9router/commit/85bc33ceafefda393bc039f0a6b0c8fc4657ac14))
* **providers:** add Nous Research OAuth + free-tier provider ([165f9b9](https://github.com/d0nj/9router/commit/165f9b90a254cdbbe31a579687a82d2b61b401df))
* **providers:** add OpenDesign Go and DeepRelay with quota tracking ([db83e88](https://github.com/d0nj/9router/commit/db83e88bd0e9b0962bdaaa7e188dde93ca606c4c))
* **providers:** add Runcrate ([b9c2722](https://github.com/d0nj/9router/commit/b9c2722540d42cd2c16663567825546aef42c54e))
* **providers:** add synthetic.new ([ebe398a](https://github.com/d0nj/9router/commit/ebe398a9f91ae98791a2f5d297569a3495afa062))
* **providers:** add Token Harbor provider ([737b1f4](https://github.com/d0nj/9router/commit/737b1f4d0a461f3f7935fe579cc0f0a8354af259))
* **providers:** per-provider custom header overrides from the registry ([b3cf3fd](https://github.com/d0nj/9router/commit/b3cf3fdef0d66772fb4099e6f15fe83979a8b06f))
* **providers:** prefill new connection name with next free index ([ae326ab](https://github.com/d0nj/9router/commit/ae326ab0753ddb5af39fc34422c455ffeaa31f1a))
* **proxy-pools:** add Netlify relay proxy pool ([4fa4603](https://github.com/d0nj/9router/commit/4fa46034abcdcb22981137c09a7f9d15e8a5bc48))
* **proxy-pools:** filter status and select visible ranges ([12256f7](https://github.com/d0nj/9router/commit/12256f725e1e6577a0ff541832dcd7b8038a1643))
* **quota:** anchored auto-ping schedule at fixed local times ([#4848](https://github.com/d0nj/9router/issues/4848)) ([be51142](https://github.com/d0nj/9router/commit/be51142b4aca48d0599ec00b45bd9ccaaed420dd))
* **quota:** sync ?provider= URL param with provider filter for bookmarkable deep links ([#4395](https://github.com/d0nj/9router/issues/4395)) ([65826d9](https://github.com/d0nj/9router/commit/65826d95f2f32cfe6411b2242435dd1e9bd413dd))
* **quota:** unify auto-ping mode selection and default to local timezone ([28d4015](https://github.com/d0nj/9router/commit/28d4015966f2d71a67d665bad803ce7e98b1e9b2))
* **rtk:** add a user-authored custom system prompt ([8a84204](https://github.com/d0nj/9router/commit/8a8420430fb19aeb41119b2225d0ee97c5c2a9d2))
* **rtk:** add pytest and go test filters that keep failures verbatim ([68e4d26](https://github.com/d0nj/9router/commit/68e4d26e9734338b9007da21083b6c4fd123148e))
* **rtk:** add upstream-safe normalization and exempt Read results ([7f62168](https://github.com/d0nj/9router/commit/7f6216808f1a6f7d08e439e06c52a381f7de3353))
* **search:** add Desearch web search provider ([99cbcc8](https://github.com/d0nj/9router/commit/99cbcc8afe444f15044bc876d34f044b05e766ca))
* **sensenova:** add sensenova-6.8-flash and glm-5.3 to model list ([b9c3454](https://github.com/d0nj/9router/commit/b9c34543b4d6cf833bbe47b59ca7b768bc5b4e14))
* **stt:** add Codex OAuth transcription provider ([421f226](https://github.com/d0nj/9router/commit/421f226261750e52323e15d2d26fc964113d96a5)), closes [#5074](https://github.com/d0nj/9router/issues/5074)
* **systemone:** support Cloudflare AI clef-flash endpoint ([d2f9017](https://github.com/d0nj/9router/commit/d2f9017758485f6ab0ffeaaa72f66831c6cd9d26))
* **thinking:** return Claude thinking text to OpenAI-format clients ([90b0693](https://github.com/d0nj/9router/commit/90b06934234337af441cecb4f3acd60a5eef6904))
* **token-saver:** add REA allow prompt toggle ([fdd942d](https://github.com/d0nj/9router/commit/fdd942de8af60c64c9dc9cf83767cf22f16ca842))
* **tts:** add Ollama Local TTS provider support (Phonon) ([31a9d26](https://github.com/d0nj/9router/commit/31a9d2620d0dc329a14d587974391315f4f32dc6))
* **ui:** add a clear button to Input ([ec3120c](https://github.com/d0nj/9router/commit/ec3120ce577a6c4dcb7c1dcbc4e6aac301d94079))
* **ui:** model picker regex/negation search, batch select, provider filtering ([da1756a](https://github.com/d0nj/9router/commit/da1756a823f682aba8a02198fd17535e0401ad65))
* **usage:** Cursor IDE quota via DashboardService (spend + request buckets) ([#4689](https://github.com/d0nj/9router/issues/4689)) ([3ef4d8e](https://github.com/d0nj/9router/commit/3ef4d8e311ee17c8d0280b73eef3618011d7426e))
* **usage:** render absolute quota expiry ([7386479](https://github.com/d0nj/9router/commit/7386479767b531b888dae2bd909bfec82ff13424))
* **usage:** restyle usage tables in liquid glass and sync selects ([2e06cdd](https://github.com/d0nj/9router/commit/2e06cddc190cd82102dd00ad7c068c18c06e04f3))
* **web-cookie:** add web provider executors, browser pool and login capture ([38a0c44](https://github.com/d0nj/9router/commit/38a0c4490a843b27a0985be32cd23cb5fe2aca79))
* **web:** add TinyFish search and fetch provider ([60e890d](https://github.com/d0nj/9router/commit/60e890d7f18b5a82f3690cbeb92f243e17d49f04))
* **xai:** add Grok speech synthesis and file transcription ([daba1e0](https://github.com/d0nj/9router/commit/daba1e00eca6994c7963a7a798d514e8f01c54c9))
* **zcode:** add CLI device-login OAuth provider ([929597b](https://github.com/d0nj/9router/commit/929597bae533a4232eb5239b7f5cb86e686e0f16))
* **zcode:** add GLM effort tiers and Flash vision ([f8b17f0](https://github.com/d0nj/9router/commit/f8b17f0b64cb2bce0d16c7a69857f90fbbdd2eb1))
* **zcode:** add plan executor and client fingerprint ([3c2692c](https://github.com/d0nj/9router/commit/3c2692c9a9a4d905f339c9fe80531bb832045307))
* **zcode:** add start-plan usage balances ([b35da37](https://github.com/d0nj/9router/commit/b35da37771b3f3a74cc67d925cb438aa5944b045))
* **zcode:** register provider, models, and pricing ([6444822](https://github.com/d0nj/9router/commit/6444822def2ee7465e887fc8596c7cbecf757ac4))
* **zcode:** resolve coding and start plans ([49ccf01](https://github.com/d0nj/9router/commit/49ccf0148d70a0be82ebee60a6768603cf59046f))


### Bug Fixes

* **antigravity:** align the client identity with the live IDE and keep the UA shape ([6b8b7ce](https://github.com/d0nj/9router/commit/6b8b7ceb9f8809b6df73a4c3bf4d6c98295cd734))
* **antigravity:** bump fingerprint to Hub 2.33.0 ([05fa58b](https://github.com/d0nj/9router/commit/05fa58b8ce714b3cf3afc66692d212e7418d405b))
* **antigravity:** correct Gemini 4 and Claude 5.5 model ids and thinking tiers ([767d7ae](https://github.com/d0nj/9router/commit/767d7aeb0b342cfd849d54de19bd04e13810bb7f))
* **antigravity:** limit Claude 5.5 to name, low, medium, and high options ([5c1ead7](https://github.com/d0nj/9router/commit/5c1ead7e82bf5a417ad49d08af963edb6a33567f))
* **antigravity:** map Claude 5.5 to upstream high/medium/low models ([0c68a0e](https://github.com/d0nj/9router/commit/0c68a0e9c1af093b7989d9b6fcfb3a11de981717))
* **antigravity:** mirror native request identity and bound 429 re-sends ([2ed59a1](https://github.com/d0nj/9router/commit/2ed59a160f62646f96af0c31442fcb15d9a91ded))
* **antigravity:** preserve inline text attachments ([90e7293](https://github.com/d0nj/9router/commit/90e729315239f2a44985e2c9e93a26b7dd9214cb))
* **antigravity:** resolve tiered models from client reasoning effort ([82aeb90](https://github.com/d0nj/9router/commit/82aeb907941baf9806689a46fe2248b2b865a76d))
* **antigravity:** restore persisted Gemini tool signatures ([0e6fb26](https://github.com/d0nj/9router/commit/0e6fb267cb93679ae95c7550920bdf2d94e575bd))
* **antigravity:** restore persisted Gemini tool signatures ([fe19cd2](https://github.com/d0nj/9router/commit/fe19cd2c702c586493bdc1c9ae39e3fd3d931818))
* **antigravity:** rewrite OpenClaw prompt header and use live model catalog ([c779db2](https://github.com/d0nj/9router/commit/c779db2befb7b64910c13722e1a71167892a2780))
* **antigravity:** strip ~optional from tool schemas ([cdcd09c](https://github.com/d0nj/9router/commit/cdcd09cc1966986ea70394857576696b67cb6371)), closes [#5573](https://github.com/d0nj/9router/issues/5573)
* **antigravity:** strip agent fingerprints and drop empty system parts ([46acf3c](https://github.com/d0nj/9router/commit/46acf3c6ffc4566bee13a9492989ebb21faed888))
* **antigravity:** strip Hermes prompt lines that trigger fake 429 ([bb39917](https://github.com/d0nj/9router/commit/bb399170a84d8955f36b126c2505b76c258d2c2c))
* **antigravity:** use hub/2.24.0 User-Agent and add Gemini 4 Argon medium/low tiers ([#4816](https://github.com/d0nj/9router/issues/4816)) ([f172c3c](https://github.com/d0nj/9router/commit/f172c3c4a622dc531b4ce47a24f7a61ed0f530da))
* **auth:** release 429 locks once usage shows quota is back ([d70dace](https://github.com/d0nj/9router/commit/d70dace44f86d7bb7d0c8712ab706c1a58afe8ba))
* **awsquick:** attach metadata usage to finish chunk, 0-index tool calls, and summarize thinking ([d27e503](https://github.com/d0nj/9router/commit/d27e503524788569f4989276de44280b5a498f97))
* **awsquick:** copy desktop app client registration exactly ([737a6a1](https://github.com/d0nj/9router/commit/737a6a13194a38f69a06a2fdd744cd3b07811a0a))
* **awsquick:** decode AWS EventStream frames, match proxy headers/envelope, surface rejections ([c948930](https://github.com/d0nj/9router/commit/c948930730ffbd90b446fb6ae34ec54c7c32e61e))
* **awsquick:** exchange JWT-shaped auth codes instead of storing them as tokens ([97126ac](https://github.com/d0nj/9router/commit/97126ac8969dc7e59df69784f5569131473f486c))
* **awsquick:** register public client with loopback IP redirect ([e26d319](https://github.com/d0nj/9router/commit/e26d3190ab75377f3141dc5ff75e629a19559cd9))
* **awsquick:** reset manual callback stage when OAuth flow restarts ([de92c25](https://github.com/d0nj/9router/commit/de92c257ca3772956ca32c0512e76e87d2e0e055))
* **awsquick:** resolve two-stage loopback callbacks and fix proxy session registration ([1390aa1](https://github.com/d0nj/9router/commit/1390aa14ddd2dddb5674f82f93977d57220cb551))
* **awsquick:** satisfy bedrock-proxy system prefix check, merge tool turns, and stream thinking ([c9431d5](https://github.com/d0nj/9router/commit/c9431d507dbabc7091662d6c0b5db3aded93df81))
* **awsquick:** surface usageLimitExceeded and pre-stream errors as HTTP errors ([4c2eb8a](https://github.com/d0nj/9router/commit/4c2eb8ab4c8b3472fff5bdeada86103cb7d5f572))
* **awsquick:** use the desktop chat source label ([7b300c8](https://github.com/d0nj/9router/commit/7b300c82ecefbffb12dc95583db4d30089f2be46))
* **awsquick:** wire executor refreshCredentials and classify invalid_grant ([21c8afa](https://github.com/d0nj/9router/commit/21c8afa2678f80b48bdf26da1573a833f02c5dd4))
* **azure:** route requests to configured deployment pools ([0641ab7](https://github.com/d0nj/9router/commit/0641ab7571f53ae42d09e7ccacf08e712eab851a))
* **capabilities:** add deepseek-v4-1-flash vision alias; fix(modal): add zed to live catalog providers ([8a4f4d9](https://github.com/d0nj/9router/commit/8a4f4d9d2cf552f250cb3a37b525cfef9546c251))
* **capabilities:** add GLM-5.4 (1M context, thinking cannot be disabled) ([25ec5b6](https://github.com/d0nj/9router/commit/25ec5b689acd37c26ff9e599dbdd087de4b96a27))
* **capabilities:** add missing OpenCode Free reasoning entries (space-bunny & co) ([4c58e7f](https://github.com/d0nj/9router/commit/4c58e7f318fcd0a59cd05a10fa8f777c258b8b0c))
* **capabilities:** advertise PDF input for current Claude models ([#4761](https://github.com/d0nj/9router/issues/4761)) ([f5f8803](https://github.com/d0nj/9router/commit/f5f880394eee7719a36181a0e9be9dfb18ba4161))
* **capabilities:** advertise the real Command Code output cap ([53e2553](https://github.com/d0nj/9router/commit/53e2553bfb6aa4490d55803546696a61d1602f5e)), closes [#5268](https://github.com/d0nj/9router/issues/5268)
* **capabilities:** give Grok 4.7 its 500k context window ([b065531](https://github.com/d0nj/9router/commit/b0655314b79c7a7bfb7288982cddb98503641429))
* **capabilities:** GLM-5.2/5.3 context is 1M, not the stale 200k pin ([#4544](https://github.com/d0nj/9router/issues/4544)) ([0f7f6e7](https://github.com/d0nj/9router/commit/0f7f6e72a9a63678e2d7801be0cd907fc67df739))
* **capabilities:** GLM-5.3 cannot disable thinking ([#4656](https://github.com/d0nj/9router/issues/4656)) ([c61ee37](https://github.com/d0nj/9router/commit/c61ee37dde5bc0bfff8ea50fcefb57c54a8c3a82))
* **capabilities:** GLM-5.4 accepts image, video and document input ([1c6051a](https://github.com/d0nj/9router/commit/1c6051a90038801092dc9220e1bad54f69f350e8))
* **capabilities:** honor the caps a user declares for a custom model ([0a7a433](https://github.com/d0nj/9router/commit/0a7a433e0f197f6461beef590c32078c341af6bc))
* **capabilities:** merge duplicate opencode override; align tests with request-scoped 4xx ([239290a](https://github.com/d0nj/9router/commit/239290aac462d6cde9631111fb3ed10fa76f0e1a))
* **capabilities:** publish real GPT-6/GPT-5.4+ context windows and combo token limits ([89ffac5](https://github.com/d0nj/9router/commit/89ffac5a2c8108449c432afd1ad6531578fa81cd))
* **capabilities:** send reasoning_effort for OpenCode's glm-5.3-flash-free ([32c5f30](https://github.com/d0nj/9router/commit/32c5f30a0a2074269d7d4cb269d93e7db59d9877))
* **capabilities:** stop caching the catalog source per module copy ([#4351](https://github.com/d0nj/9router/issues/4351)) ([fdcba3e](https://github.com/d0nj/9router/commit/fdcba3e1b2d475d1755e43c447929f17cc6d0c7f))
* **chatgpt-web:** send auth headers when downloading generated image files ([33d4997](https://github.com/d0nj/9router/commit/33d4997e7b63697e4c283f7e0b287f8f1020bc09))
* **chatgpt:** lock sharing-limit accounts for 1h instead of 300s backoff cap ([b6b6702](https://github.com/d0nj/9router/commit/b6b6702155f9b70deb48216c4e27afbbe40b4a35))
* **chatgpt:** rotate accounts on subscription sharing usage limit ([d64297d](https://github.com/d0nj/9router/commit/d64297d3d5ebf4405055af87dfcaa0938b2b6dbe))
* **chat:** reject SSE errors in non-streaming responses ([56dbf46](https://github.com/d0nj/9router/commit/56dbf466f10787d284b09bd28e35c0f7171b6d06))
* **claude:** align OAuth fingerprint and request shaping with the CLI ([85e9243](https://github.com/d0nj/9router/commit/85e9243fcb7c6aeef537cb9c2d984b1a366b748b))
* **claude:** cache a tool loop's final tool results with the 4th breakpoint ([49c761c](https://github.com/d0nj/9router/commit/49c761cd675bd55a460545b74fb15f45ed95596e))
* **claude:** decloak tool names when toolNameMap misses ([#4342](https://github.com/d0nj/9router/issues/4342)) ([b65d2d0](https://github.com/d0nj/9router/commit/b65d2d0a6a4f64aa5d5cde76ad21e8f00c96a149))
* **claude:** inject unsigned thinking placeholders for opencode-go DeepSeek /messages ([#4436](https://github.com/d0nj/9router/issues/4436)) ([08b21fe](https://github.com/d0nj/9router/commit/08b21fea065e7bb4421404c5a8d0be9748f5c016))
* **claude:** keep a trailing user turn so cleanup never yields assistant prefill ([75834e9](https://github.com/d0nj/9router/commit/75834e96fffa082ea07d03356a02225f47bb3016))
* **claude:** keep adaptive thinking for Haiku 5.5 on the passthrough ([0ad0a72](https://github.com/d0nj/9router/commit/0ad0a722b87ce6adcd0d2dbbcb696bdd2f129cd5)), closes [#5183](https://github.com/d0nj/9router/issues/5183)
* **claude:** keep CC native tool names unsuffixed when cloaking ([82d298f](https://github.com/d0nj/9router/commit/82d298f255cb9beb0d648380227197d9b4a8e7e8))
* **claude:** keep signed thinking across turns and signature format changes ([f62c8c0](https://github.com/d0nj/9router/commit/f62c8c04ff07045fbd7e87410bf6569a2f16d3f6))
* **claude:** preserve intentional prefill from non-messages[] source formats ([5e9bd46](https://github.com/d0nj/9router/commit/5e9bd464f269f63badd302078b191b85dcc7c70b))
* **claude:** recover usage locks reset outside 9router ([33d105a](https://github.com/d0nj/9router/commit/33d105a40b6eaa2a258da262075654fa8dc9af4e))
* **claude:** rename tool_reference blocks when cloaking tools ([f4f5f18](https://github.com/d0nj/9router/commit/f4f5f18379b01218ca7742b8d0e4edce902b7161))
* **claude:** resolve Sonnet 5.x to adaptive thinking so no forged thinking placeholders are sent ([ccd0677](https://github.com/d0nj/9router/commit/ccd0677dc1fd4a31cc75013c417f53b6b0bdeff6))
* **claude:** retire Fable 5.1 from the model catalogs ([12e7930](https://github.com/d0nj/9router/commit/12e7930e587b80b5db35e0177a1f0b8c666aa5e4))
* **claude:** set official Opus 5.5 pricing and capabilities ([3f3f016](https://github.com/d0nj/9router/commit/3f3f01671703d79aa2916a8177838ae1142333e2))
* **cli-tools:** configure Pi model input, reasoning and thinking levels ([1ca0761](https://github.com/d0nj/9router/commit/1ca076167ede2519f500beb1dbae296247192642))
* **cli-tools:** include no-auth, alias and custom models in Add All Active Models ([69d51c0](https://github.com/d0nj/9router/commit/69d51c0c3f2d85b3f9aee10fd5f1e1ff5b1d30ef))
* **cli-tools:** keep a hand-set Pi model name across Apply ([50dcaa0](https://github.com/d0nj/9router/commit/50dcaa0ccc99f5ede9a50cb38d7b21a0b229ea04))
* **cli-tools:** keep existing ANTHROPIC_AUTH_TOKEN when applying Claude settings ([c469030](https://github.com/d0nj/9router/commit/c4690307ce641d37488c95914ac2513af7d5234b))
* **cli-tools:** offer commandcode and claude live catalogs in the pickers ([9fb84c9](https://github.com/d0nj/9router/commit/9fb84c94f16d1b251a90aba72b7c9c134037ba5d))
* **cli-tools:** refresh Codex settings after apply ([#4347](https://github.com/d0nj/9router/issues/4347)) ([8f20daa](https://github.com/d0nj/9router/commit/8f20daac6b3fdef535780f2ded8649527f63a179))
* **cli-tools:** replace sk_9router placeholder with first active dashboard API key ([06eda8b](https://github.com/d0nj/9router/commit/06eda8b081cd94bb512658df231efd124a9b66f7))
* **cli-tools:** stop resetting Pi model caps and let users pick them ([72cb589](https://github.com/d0nj/9router/commit/72cb589e1805ebd75114c3f08b51e9eecd91faca))
* **cli:** default Claude Code Sonnet to claude-sonnet-5-5 ([201f470](https://github.com/d0nj/9router/commit/201f47008dd73864254204a9be3d2cba8c3eb0c7))
* **cli:** ship deepseek-pow-hash.js next to PoW worker ([64a23dc](https://github.com/d0nj/9router/commit/64a23dc2b63cd71ed234ca51bee5a29a13a215c1)), closes [#5460](https://github.com/d0nj/9router/issues/5460)
* **cli:** store model IDs in TUI combos ([b677bfc](https://github.com/d0nj/9router/commit/b677bfce34ddc072d797f5997c7baae66d4acdd4))
* **cli:** take `connect` models from the server; add `show`, `--save`, Pi and Oh My Pi ([8a90d3c](https://github.com/d0nj/9router/commit/8a90d3c9d644f82484e2b4fd9b7edbe641e2ac89))
* **cloudflare-ai:** add clef, clef-omni, and clairic System One models and custom upstreamModelId ([#5748](https://github.com/d0nj/9router/issues/5748)) ([46f488b](https://github.com/d0nj/9router/commit/46f488b100aacd333cc97408df22b5902a5ab9fb))
* **cloudflare-ai:** prune deprecated and absent models and add active catalog replacements ([#5735](https://github.com/d0nj/9router/issues/5735)) ([ecb4d49](https://github.com/d0nj/9router/commit/ecb4d49eb886127142ed6ab91fcc87c0f64217b0))
* **codebuddy-intl:** preserve client system prompts and sanitize CLI agent identity ([3ca0463](https://github.com/d0nj/9router/commit/3ca0463989976a311302869bdc25684c37b56468))
* **codebuddy-intl:** send X-Conversation-ID header family to clear 11128 ([c406310](https://github.com/d0nj/9router/commit/c406310b63f8ac86f9a494f8022d96ca2f853597))
* **codebuddy:** back off blocked international connections ([3b137aa](https://github.com/d0nj/9router/commit/3b137aa6d513babcab45650e86554a0ec3176f98)), closes [#5024](https://github.com/d0nj/9router/issues/5024)
* **codebuddy:** emit a single valid SSE completion ([84fac8c](https://github.com/d0nj/9router/commit/84fac8cef3826b4d7d5b4e2c90caf71ceb958501)), closes [#4640](https://github.com/d0nj/9router/issues/4640)
* **codebuddy:** resolve 11128 channel verification error on codebuddy-cn and codebuddy-intl ([65a3faa](https://github.com/d0nj/9router/commit/65a3faa7e165e5d17bab0bab181a75ee1b21a4ee))
* **codebuddy:** send plugin request/conversation id headers ([3fd925a](https://github.com/d0nj/9router/commit/3fd925abfabb7cbe95e602cddff67a62246a13e6))
* **codex-image:** drive image_generation from gpt-6-sol ([fbac122](https://github.com/d0nj/9router/commit/fbac122069194b316f6dcf2886a06eeae8467db0))
* **codex-image:** fall back to gpt-5.6-terra when the account rejects gpt-6-sol ([5bb041e](https://github.com/d0nj/9router/commit/5bb041eda8fe366157ddff7c94bdcc9e94a4e16c))
* **codex-image:** handle upstream image tool failures ([a6d3cdb](https://github.com/d0nj/9router/commit/a6d3cdbf7ece0de79671f4890f3d0a9ac5c035fc))
* **codex-image:** send GPT Image edits to the native images/edits endpoint ([85c91c4](https://github.com/d0nj/9router/commit/85c91c4e466946de4c94274841b8f4b4de031790))
* **codex-image:** skip ChatGPT Free accounts and use a Go-compatible main model ([b08f12d](https://github.com/d0nj/9router/commit/b08f12d5fd80d44e23f8266338ea6707d15b2cf7))
* **codex-image:** use native OAuth image generation safely ([783c932](https://github.com/d0nj/9router/commit/783c9325f37e32d9a9121146a58ed3e833f16264))
* **codex:** add GPT-6 Sol/Luna capabilities and official pricing ([92c7bdd](https://github.com/d0nj/9router/commit/92c7bdd5bc1ff79fc226b35a38b391a6535a318f))
* **codex:** advertise Codex CLI 0.167.1 ([aaf9b65](https://github.com/d0nj/9router/commit/aaf9b65f88b77feb840a1eb03c7fe8695e51cead))
* **codex:** drop retired gpt-5.5 from registry, image and auto-ping ([7878f53](https://github.com/d0nj/9router/commit/7878f53ba29dd32707083408fcbfcb3b6e3cadd2))
* **codex:** fail over on startup overload before committing the stream ([6677f5a](https://github.com/d0nj/9router/commit/6677f5abca30d9325ac87d4cd643984357b04355))
* **codex:** omit tool schema regex lookaround ([1eca47b](https://github.com/d0nj/9router/commit/1eca47b448952964c70a134122cce6ba89a160f7)), closes [#6040](https://github.com/d0nj/9router/issues/6040)
* **codex:** preserve explicit tool strict flags ([0dd4d6b](https://github.com/d0nj/9router/commit/0dd4d6be24a1f996be73b9bc470cb0861ac2df75))
* **codex:** preserve hosted web search on GPT-6 Sol/Luna ([7bf9317](https://github.com/d0nj/9router/commit/7bf93178140c8792e3b351415f9b2f68fa07d102))
* **codex:** recover usage locks reset outside 9router ([64052a9](https://github.com/d0nj/9router/commit/64052a99455f96697f51c04263ab972919bc1865))
* **codex:** refresh CLI identity for GPT-6.1 Sol ([ca6e840](https://github.com/d0nj/9router/commit/ca6e8407f105ca6d7e26633f0cac87e8ba6299ae)), closes [#4471](https://github.com/d0nj/9router/issues/4471)
* **codex:** remove ghost models, add gpt-daybreak/reserve, route gpt-5.x/6.x bare slugs to codex ([#4418](https://github.com/d0nj/9router/issues/4418)) ([8f9ff44](https://github.com/d0nj/9router/commit/8f9ff44f270cec369c3546290300d565e89bca0f))
* **codex:** return image token usage to clients ([c430752](https://github.com/d0nj/9router/commit/c430752d1642a184dce8ebe23da6c40492252252)), closes [#5905](https://github.com/d0nj/9router/issues/5905)
* **codex:** stop in-stream overloads from reaching clients as empty 200s ([33b7b0e](https://github.com/d0nj/9router/commit/33b7b0e758b58567f6fe8b1f0d386a46ffc61b26))
* **codex:** stop refresh-token reuse that logs accounts out on auto-ping ([0bc7f86](https://github.com/d0nj/9router/commit/0bc7f86e4b4e9a20434373383fe7d78cf1db157c))
* **codex:** strip unsupported uniqueItems tool schema keyword ([9e44d6c](https://github.com/d0nj/9router/commit/9e44d6cc29ed9ecb29663ea02de71dab9184bc25))
* **combo:** advance past a request-scoped 4xx instead of ending the combo ([5cdcddf](https://github.com/d0nj/9router/commit/5cdcddf55f4b08fbd45c3798c712608544c569d2))
* **combo:** fall through on empty-content streaming responses ([ca7b540](https://github.com/d0nj/9router/commit/ca7b54011daf4532b3b7ececa90a125bafb99056))
* **combo:** fallback when model returns HTTP 200 with zero usable content ([#4750](https://github.com/d0nj/9router/issues/4750)) ([8f4e380](https://github.com/d0nj/9router/commit/8f4e380073151d2626e5104afbee2d95738eaf26))
* **combo:** show compatible node models in picker without a connection ([#4659](https://github.com/d0nj/9router/issues/4659)) ([6a1573e](https://github.com/d0nj/9router/commit/6a1573ebafd1b9cc1b509650e15d3d669e56df94))
* **combos:** show SearXNG in Web Search model picker ([3a936d1](https://github.com/d0nj/9router/commit/3a936d13a38692988bf35f5e0392722f7d77876b))
* **combos:** try the next model when credits run out ([b82f5c4](https://github.com/d0nj/9router/commit/b82f5c4a2e5f53c2723d49fe993062f9e7dba54a))
* **commandcode:** correct quota display and connection test ([4a76b8d](https://github.com/d0nj/9router/commit/4a76b8de02f7711dfb8d78b6146dab94d21468bb))
* **commandcode:** replay raw byte chunks to preserve all NDJSON lines ([c214817](https://github.com/d0nj/9router/commit/c2148179c06f8bba8bebde8fa610c864d4232eec))
* **commandcode:** seed zai-org/GLM-5.4 so it reaches /api/models and the Combo selector ([5cfa866](https://github.com/d0nj/9router/commit/5cfa866fffd0acbe493316bc16b7989b14dc4680))
* **compat:** stop advertising zstd when the runtime cannot decode it ([#5539](https://github.com/d0nj/9router/issues/5539)) ([97b2c54](https://github.com/d0nj/9router/commit/97b2c545d84201723de7a10a945359e84ada7ba6))
* **cursor:** forward reasoning effort to AgentService Run ([18ad1a8](https://github.com/d0nj/9router/commit/18ad1a89ff4f91636b4f08135b8efcfcc36af7c7))
* **cursor:** hold strictProxy on the AgentService h2 path ([#4696](https://github.com/d0nj/9router/issues/4696)) ([cfd8c61](https://github.com/d0nj/9router/commit/cfd8c61849ae8968f57794ebf1e2a01ae8cf95e1))
* **cursor:** recover long sessions from empty AgentService turns ([#4690](https://github.com/d0nj/9router/issues/4690)) ([e7f41c1](https://github.com/d0nj/9router/commit/e7f41c1332fdeca313af664be01a2f1169ae494f))
* **cursor:** reject empty AgentService turns without successful stop ([cbd594a](https://github.com/d0nj/9router/commit/cbd594acaea2a3cc30ac09f5177b7a97ec880458))
* **dashboard:** correct API key visibility guidance ([a3ca2f9](https://github.com/d0nj/9router/commit/a3ca2f9b5cb090f1babf11a8781d5c6148f83411))
* **dashboard:** exclude hidden providers from usage stats provider list ([dcc6a20](https://github.com/d0nj/9router/commit/dcc6a2055e3839228a6300eaa5395643f2b75aef))
* **dashboard:** fix mobile layouts for endpoint, provider models and cli-tools ([eea0821](https://github.com/d0nj/9router/commit/eea082157b382d25f8425e262c84aa02c3104523))
* **dashboard:** make custom model type explicit ([850eb57](https://github.com/d0nj/9router/commit/850eb573559e624d385b67065f4573d0b311e94f)), closes [#5602](https://github.com/d0nj/9router/issues/5602)
* **dashboard:** resolve combo limits with the server's capabilities ([#4360](https://github.com/d0nj/9router/issues/4360)) ([37a6b7e](https://github.com/d0nj/9router/commit/37a6b7e0f2052452700349517d849340aa3517ab))
* **dashboard:** unclip proxy dropdown and tooltips via body portal ([d95bb8e](https://github.com/d0nj/9router/commit/d95bb8ea25958f9cb01b3d3110b97c15d1ef5e56))
* **db:** strip NUL bytes from bound strings ([5a4e812](https://github.com/d0nj/9router/commit/5a4e812e44680b18a2ffe4d21386df2c0f426d8a))
* **dedupe:** drop tool_reference blocks naming stripped tools ([a3039ab](https://github.com/d0nj/9router/commit/a3039ab141c4dfc71aab434cdd2c94579bceaa42))
* **deepseek:** send the upstream model id the API actually accepts ([2924e05](https://github.com/d0nj/9router/commit/2924e0559e563ae21e42114d96a874f36616d196))
* **deepseek:** use noble-hashes port for DeepSeek PoW hash ([d7bb71c](https://github.com/d0nj/9router/commit/d7bb71ced4bd9aac1fcb53a91cb3776144ebedb7))
* **deps:** bump vulnerable dependencies to patched versions ([63fffba](https://github.com/d0nj/9router/commit/63fffba8793d525bbab7cb173de3bb146a6f18dd))
* **deps:** upgrade Monaco to 0.57.0 and pin the copy the dashboard loads ([5883110](https://github.com/d0nj/9router/commit/5883110b9d9db32b76d113a378c0ec2abf5943d7))
* **docker:** bundle lazy runtime deps so OpenCode Free resolves ([3b7acf7](https://github.com/d0nj/9router/commit/3b7acf72a5611705b9a5f5923430175ad159d3c1)), closes [#5245](https://github.com/d0nj/9router/issues/5245)
* **docker:** pin Node 22.23.4 to patch October 2026 security CVEs ([32a064e](https://github.com/d0nj/9router/commit/32a064e2080b6e4e6f8db02b1c4bf8c93ddac85e))
* **fallback:** back off on provider quota wording the rules table missed ([89cc569](https://github.com/d0nj/9router/commit/89cc56984d7fbbb285274b6a480c5869fff9803e))
* **fal:** validate new API keys through model catalog ([0cf07cc](https://github.com/d0nj/9router/commit/0cf07ccf0f15f231b92b74e2c4040ef40acbb568))
* **fetch:** honor requested Jina and Tavily output formats ([93bec5d](https://github.com/d0nj/9router/commit/93bec5d8bf818276a09a896ad280825130ae5fcd))
* **gemini:** do not treat properties map as schema node when tool param named properties ([#4620](https://github.com/d0nj/9router/issues/4620)) ([09f6d39](https://github.com/d0nj/9router/commit/09f6d3956cd9abc176832ea5db5703fe992eab67))
* **gemini:** drop sampling params and order functionResponse-last for Gemini 4 ([#4802](https://github.com/d0nj/9router/issues/4802)) ([eb37301](https://github.com/d0nj/9router/commit/eb3730170ce4cd5d999566e7b4873c0f523cf0ea))
* **gemini:** emit terminal finish chunk on truncated upstream stream ([162bd01](https://github.com/d0nj/9router/commit/162bd01d758ced4d75377581049e2d3e254436e5))
* **gemini:** preserve tool schema property names ([befb210](https://github.com/d0nj/9router/commit/befb210bf30296579d4f0d1293ddce5ec72a6585))
* **gemini:** rename $ref keys in functionResponse payloads ([625df74](https://github.com/d0nj/9router/commit/625df74db62e3f6725be3ae141f0fd6d1dbc92c1))
* **gemini:** send concrete MIME for remote images ([7ba1d1c](https://github.com/d0nj/9router/commit/7ba1d1ca21ab61fd8e867bea99e2e1f783e5986e))
* **github:** apply Claude 5.5 thinking rules to Copilot's dotted model ids ([f3e1f71](https://github.com/d0nj/9router/commit/f3e1f716a3bf522ed74e6566f9049e52c28d2f93))
* **github:** refresh Copilot fallback model catalog ([dbdbb64](https://github.com/d0nj/9router/commit/dbdbb64897234f595fd2ebbdc53cf5f1f2ca26ea))
* **github:** route Copilot embeddings to api.githubcopilot.com ([#4793](https://github.com/d0nj/9router/issues/4793)) ([51a1827](https://github.com/d0nj/9router/commit/51a1827e2d1e5170eb5e13e421dcca3409245d78))
* **glm:** route exhausted coding plans onto the Start Plan trial ([3fd9136](https://github.com/d0nj/9router/commit/3fd91364e8f7783e42d4cc5c87e5160f6f68f6d7))
* **grok-cli:** send Grok CLI 1.0.44 so proxy stops returning HTTP 426 ([6b9dc54](https://github.com/d0nj/9router/commit/6b9dc54dd2685c97bf05964497b169af94d72e72))
* **headroom:** avoid false compression warnings when tools dominate body ([#4855](https://github.com/d0nj/9router/issues/4855)) ([db81a8c](https://github.com/d0nj/9router/commit/db81a8c9f0dbb8037d00751d06ba31fa82a67250))
* **headroom:** compress native Gemini and Responses tool outputs ([a440ef4](https://github.com/d0nj/9router/commit/a440ef43b5e670aa041f7cc35081e9989fc997db)), closes [#4070](https://github.com/d0nj/9router/issues/4070)
* **headroom:** preserve native Claude PDFs and tool history ([86adae3](https://github.com/d0nj/9router/commit/86adae35c38182b2a0a097db5a5d2b65e2af0e2d))
* **headroom:** support native CommandCode requests ([792f471](https://github.com/d0nj/9router/commit/792f4719859b50ac1e7a797ee40ceb4383d491b0)), closes [#4552](https://github.com/d0nj/9router/issues/4552)
* **headroom:** use the pipx Python environment ([b0b0a4a](https://github.com/d0nj/9router/commit/b0b0a4acfaa917b541d6572a64c04b61ae3ce86e))
* **huggingface:** send fal-ai JSON through the Inference Providers router ([3155c4d](https://github.com/d0nj/9router/commit/3155c4da723d6ac5b005693132ee3c2e9427c7ab))
* **i18n:** persist dashboard language in browser ([3ecbfbe](https://github.com/d0nj/9router/commit/3ecbfbed2e5093b7a9acb084c03a9a742b339bc3))
* **kimi:** recognize K3.1 Code context limits ([7d32657](https://github.com/d0nj/9router/commit/7d32657cebbb681086a34886e698ca078247e0cb))
* **kimi:** route Responses clients to the Kimi Code /responses endpoint ([3125ac2](https://github.com/d0nj/9router/commit/3125ac2bd127d925873fd6c4ef788b4262dad112))
* **kiro:** identify as Kiro IDE 1.4.154 on every call and add Gemini 4 Hydrogen tiers ([ada236d](https://github.com/d0nj/9router/commit/ada236daec98d7ee89914ac3af9f93080843c417))
* **kiro:** normalize Anthropic model ids onto Kiro upstream aliases ([3ce2b82](https://github.com/d0nj/9router/commit/3ce2b828f33bce0c88374077bc20b6b24382a1fd))
* **kiro:** send the IDE identity on token refresh and align the Hydrogen changelog ([1da78e2](https://github.com/d0nj/9router/commit/1da78e2bfabb0ed743b4ea345cd8438cb5ed3879))
* **kiro:** send TokenType in catalog refresh for API-key / external-IdP credentials ([ba2bbd6](https://github.com/d0nj/9router/commit/ba2bbd68f18747288e0dfbd8abc9fc3706e5d3ea))
* **kiro:** stop splicing unserved regions into service hostnames ([333d249](https://github.com/d0nj/9router/commit/333d249dfb63c29c20a12131279a07a40892f5af))
* **kiro:** treat auto as vision-capable and resolve aliases in capacity adapter ([3f10b90](https://github.com/d0nj/9router/commit/3f10b90c0fc83911ebff7440eafcc92c949bd1a1))
* **media-providers:** keep the connection card for non-STT OAuth media pages ([00dd3df](https://github.com/d0nj/9router/commit/00dd3dfcbe76e967ace4f7166a017f3dcea45800))
* **minimax:** configure the response header timeout for both regions ([3ae3a41](https://github.com/d0nj/9router/commit/3ae3a417d69721d5d996196b99a28084c4ab417a))
* **mistral:** emit string text_delta for array content chunks and pin Large 4 limits ([213558f](https://github.com/d0nj/9router/commit/213558f1578a1fef97c38a8793e1d36171526c64))
* **mistral:** route Vibe allowance via metadata.call_source ([e1dbbd8](https://github.com/d0nj/9router/commit/e1dbbd8235b73c51f590920c5635ab3fbdfccc21))
* **model:** route bare claude-* ids to Claude OAuth when no anthropic connection is active ([29f3db1](https://github.com/d0nj/9router/commit/29f3db11f618fb03c84fcc63985b9a2ad02df1db))
* **models:** combo seat context limits and opencode free-model windows ([4e54858](https://github.com/d0nj/9router/commit/4e54858365db12c6d9d4c9c1d9708670fdabfa32))
* **models:** expose no-auth free providers in /v1/models and prune custom models on node deletion ([a8f63f4](https://github.com/d0nj/9router/commit/a8f63f4d7167b094e0baadcc2637d1a9eba9a016))
* **models:** publish limits for custom catalog gateways ([a0cf3dd](https://github.com/d0nj/9router/commit/a0cf3dd60f104e4bcfae6375554bfefaec9d73ea))
* **models:** show custom models in typed pickers ([c93b9db](https://github.com/d0nj/9router/commit/c93b9db3926682b6e582a7515e2ba618161a0fda))
* **muse-web:** normalize exported JSON cookie inputs ([0760c30](https://github.com/d0nj/9router/commit/0760c302eb69362ba488f21a65536aec7d9498b4))
* **muse-web:** seed __Host- cookies host-only so addCookies stops failing ([733afbf](https://github.com/d0nj/9router/commit/733afbf85ec2267a94cad639fa304d5b794a9c1d)), closes [#6016](https://github.com/d0nj/9router/issues/6016)
* **muse:** route Responses-only models to their declared transport + nest reasoning effort ([b00ba1a](https://github.com/d0nj/9router/commit/b00ba1aa4b2bf4290fa0e9772cba7ffe8db23d8e))
* **nous:** add API-key attribution tags ([#4770](https://github.com/d0nj/9router/issues/4770)) ([90f8947](https://github.com/d0nj/9router/commit/90f89471c0415daf294863f5d8f8f6fb2dc8880a))
* **nous:** drop retired session-key mint and use access token directly ([850e91d](https://github.com/d0nj/9router/commit/850e91ddbb576760b378f836a2c9dd205caa5146))
* **nvidia:** add minimax-m3.1-flash with openai thinkingFormat ([a7cbf25](https://github.com/d0nj/9router/commit/a7cbf2560538552ba7e527bb5ab7dbb22f5a31bf))
* **nvidia:** advertise tools and the 1M window for hosted Nemotron 3 Ultra ([ba3bba4](https://github.com/d0nj/9router/commit/ba3bba47093f97c1be931b8f02b092faa1496095))
* **nvidia:** coerce string-typed tool schema constraints and drop minimax thinking ([4bdec1c](https://github.com/d0nj/9router/commit/4bdec1c8274758e8864f53253bc5c01b9c7ba871))
* **nvidia:** harden NIM against parameter rejection and degraded clusters ([2275bc0](https://github.com/d0nj/9router/commit/2275bc0d322a8cbfab372cec665653f5d8c9e900))
* **nvidia:** normalize reasoning aliases for NIM ([ced0cf6](https://github.com/d0nj/9router/commit/ced0cf6e6c5583e82d7d66e2555712b5dbbf7809))
* **oauth:** bypass RST-ed direct dispatcher for AWS SSO OIDC calls ([e6493bf](https://github.com/d0nj/9router/commit/e6493bfabb905958568427857f455f07bcf34b68))
* **oauth:** catch network and parse errors in refreshKiroToken ([df51ed7](https://github.com/d0nj/9router/commit/df51ed774aecab3c156452cc96bcf750f67075c6))
* **oauth:** reach AWS Quick OIDC from Docker and bump Next.js to 16.4.6 ([a916d2f](https://github.com/d0nj/9router/commit/a916d2fcd725965abbe9e59a662c2ef3e572a5eb))
* **oauth:** stop Zed paste-token crash and add IDE auto-import ([#4359](https://github.com/d0nj/9router/issues/4359)) ([7a436d2](https://github.com/d0nj/9router/commit/7a436d209cb3d1153e37448e669ff98d12c3cb2d))
* **ollama:** report prompt_eval_cached_count as cached_tokens in usage tracking ([4662724](https://github.com/d0nj/9router/commit/466272490beec96bef0cde1f454c344b559cedc7))
* **openai:** rename max_tokens to max_completion_tokens ([7c42d8f](https://github.com/d0nj/9router/commit/7c42d8f87bac934184f633f985c8a944c8c6336e))
* **opencode-free:** full reasoning support for oc/mimo-v2.6-flash-free ([b833128](https://github.com/d0nj/9router/commit/b833128338ab5c1af7a994767167c3ed0daf8ab5))
* **opencode-go:** omit stop for Muse Ember 1.1 Free ([0ebbb1b](https://github.com/d0nj/9router/commit/0ebbb1b9f2e2ff71391c5fa3bab8924fef34588e))
* **opencode-go:** route claude-haiku-5-5 to /messages with adaptive thinking ([#4727](https://github.com/d0nj/9router/issues/4727)) ([c864436](https://github.com/d0nj/9router/commit/c86443689135c624fe4afd1d990b503a27eed10c))
* **opencode-go:** use Claude reasoning on the Messages transport ([633c82f](https://github.com/d0nj/9router/commit/633c82f565807dca3d7ba51c03e8dde0aa7f7e82))
* **opencode-go:** use current inference endpoint ([7ef6df5](https://github.com/d0nj/9router/commit/7ef6df5615118fcf041aaeb588618e233a8446a6))
* **opencode-zen:** use attested free-tier identity for -free models on keyed lane ([#4784](https://github.com/d0nj/9router/issues/4784)) ([59e9b52](https://github.com/d0nj/9router/commit/59e9b5264c52f3e8bdceed0858888affb41bdb41))
* **opencode:** alias declared tool names containing "terminal" on the free tier ([95dafae](https://github.com/d0nj/9router/commit/95dafae3ad3e9fd8e4b4ec0f6aa8567f285086ff))
* **opencode:** align session headers and UA validation with OpenCode CLI v2 ([a6ceaf0](https://github.com/d0nj/9router/commit/a6ceaf03d64c51227eb7e1aeb97b480f1f5a8259))
* **opencode:** bump the free-lane CLI User-Agent to 2.0.27 ([6f07bc0](https://github.com/d0nj/9router/commit/6f07bc0523fe6e3e59ee73900db46f1bb71502e0))
* **opencode:** cap oc/deepseek-v4.1-flash-free context window at 330k ([1da5b0d](https://github.com/d0nj/9router/commit/1da5b0d7a9a0fe18cda36ca84f2ea7bd0e7bf62b))
* **opencode:** carry the selected proxy through the wreq-js transport ([a76c2af](https://github.com/d0nj/9router/commit/a76c2afc93e34070cf11685968c47a06fcd1fcb0))
* **opencode:** clamp max_output_tokens for muse-spark to [8000, 1M] to avoid empty completions ([9a7211d](https://github.com/d0nj/9router/commit/9a7211deb3b6e2a90832bdc238ec488f7cf412bc))
* **opencode:** drop the zai thinking object on the free lane's GLM-5.3 ([7e8dfe8](https://github.com/d0nj/9router/commit/7e8dfe80846d80d16e4757fc58d5c9f8bc9ec481))
* **opencode:** encode inverted timestamp in translated session IDs ([#4780](https://github.com/d0nj/9router/issues/4780)) ([ef4679d](https://github.com/d0nj/9router/commit/ef4679dfa4a160c6e0977e0ad0a101e89fc3db4f))
* **opencode:** encode inverted timestamp in translated session IDs ([#4780](https://github.com/d0nj/9router/issues/4780)) ([35fb8f5](https://github.com/d0nj/9router/commit/35fb8f527cee40caf1727befe6063968bd2e1d25))
* **opencode:** honor low|high|max reasoning efforts for zen free deepseek-v4.1-flash ([313559f](https://github.com/d0nj/9router/commit/313559f4709368aee020f598747593ef57a462a8))
* **opencode:** honor low|high|max reasoning efforts for zen free deepseek-v4.1-flash ([a0a81c4](https://github.com/d0nj/9router/commit/a0a81c4d1735c8f692ee83b7bab7c5419c158b63))
* **opencode:** inject reasoning_content placeholder for Zen multi-turn chats ([#4805](https://github.com/d0nj/9router/issues/4805)) ([e964e48](https://github.com/d0nj/9router/commit/e964e4826715f3f9590d55314e968bcdfca194b6))
* **opencode:** move free tier to /inference/v1 with the v2 client fingerprint ([#4842](https://github.com/d0nj/9router/issues/4842)) ([5bdcd5e](https://github.com/d0nj/9router/commit/5bdcd5e7674d8f8f1139c07104e72c8ac094f6b4))
* **opencode:** normalize colliding fingerprint tool definitions in place ([483c10f](https://github.com/d0nj/9router/commit/483c10f597120d22295b091dea79fc38febe2b12))
* **opencode:** restore the free tier with the TLS client Hello it accepts ([ce060c7](https://github.com/d0nj/9router/commit/ce060c79b9133b08c90ae7f7aaea49aa79afbfb3))
* **opencode:** retry free-lane overload 429 and drop rejected sessions ([989b1ee](https://github.com/d0nj/9router/commit/989b1eecb98f2e378fa8713f4c9b0fe40099e19b))
* **opencode:** send the CLI env marker and accept OS shell wordings ([25878ce](https://github.com/d0nj/9router/commit/25878ce373e7e4f2b2143aaa72af7e4f20cd6c7a))
* **opencode:** update free tier endpoint, tool quartet, and headers for OpenCode v2 ([3cfe708](https://github.com/d0nj/9router/commit/3cfe70899d5084735a15fe77d6d2a80c10487fe9))
* **opencode:** use canonical inverted-timestamp session IDs to prevent 403 FreeTierError ([2892a64](https://github.com/d0nj/9router/commit/2892a641dfd46eb4199d44b39fc5baf24e74903b))
* **param-support:** drop response_format for opencode-go deepseek models ([468aa7d](https://github.com/d0nj/9router/commit/468aa7d9ed8f34c4a94255def591e99634bfecb9))
* **pi-settings:** declare existingProvider before use in POST ([342ecb0](https://github.com/d0nj/9router/commit/342ecb0dd18454f4f623bed2ca1310ef17d8cf16))
* **pricing:** bill Claude at its published rates, synced from models.dev ([f87e3d0](https://github.com/d0nj/9router/commit/f87e3d0b2d4ec9834344d7206890f1d52082ad41))
* **pricing:** bill gemini-4 models at their real rate ([4c7804e](https://github.com/d0nj/9router/commit/4c7804ef29bc12b4437a594042e03106d73a0176))
* **providers:** Alibaba Token Plan dual-endpoint + usage accounting ([dbe446d](https://github.com/d0nj/9router/commit/dbe446d05ff2c4b5221dba2685c7545121346a01))
* **providers:** lift OpenDesign Go chat-lane reasoning alias ([9fe7ccb](https://github.com/d0nj/9router/commit/9fe7ccb009385b0b80f409da7d7830af74d7b828))
* **providers:** resolve CommandCode models from its live catalog ([fa73c93](https://github.com/d0nj/9router/commit/fa73c93894608d804cf2887a974133360cd0b134))
* **providers:** treat LLM|id|secret as opaque token in bulk-add, not name|key ([a199d77](https://github.com/d0nj/9router/commit/a199d777d6e304f560777aecb10c74d0e058e17e))
* **proxy-pools:** upload Cloudflare worker as a hand-built multipart body ([f5f3d39](https://github.com/d0nj/9router/commit/f5f3d3969eed913f07b4fb046aab1dc97a051727))
* **proxy:** auto-fallback to insecure TLS on self-signed cert errors ([b58bd80](https://github.com/d0nj/9router/commit/b58bd80406a24030acac6312fce519534c61947a))
* **proxy:** cap keep-alive and replay stale sockets on the proxy dispatcher ([efd3da3](https://github.com/d0nj/9router/commit/efd3da32d33bf20b6952c0b7527a2cb4cae43909))
* **proxyFetch:** stop reusing dead keep-alive sockets upstream edges drop silently ([963787f](https://github.com/d0nj/9router/commit/963787f73fe00bd068b786cf93f69c4c4fea96c2))
* **proxy:** hold strictProxy when no proxy resolves ([24664f2](https://github.com/d0nj/9router/commit/24664f2c5a2a6b047c862d52106e063ff2b4eb37))
* **qoder:** show all catalog models and sync latest display names ([597ee68](https://github.com/d0nj/9router/commit/597ee684ddd481c6dabeb4fd67374a917817234c))
* **qoder:** sign image uploads with multipart length ([ef55a10](https://github.com/d0nj/9router/commit/ef55a10c6242def4ed85862545c72e42f43959bd))
* **qoder:** stop failing queued models, route Sonus/Cantus, restore capabilities ([2720cd2](https://github.com/d0nj/9router/commit/2720cd2a06e1154804b33ca5f7cdbb47a1792336))
* **qoder:** surface add-on (free-credit promo) quota in the quota tracker ([#4758](https://github.com/d0nj/9router/issues/4758)) ([b2aaf83](https://github.com/d0nj/9router/commit/b2aaf83bbc4cd6c566cf5262f0af9527c6242ef6))
* **quota:** catch Claude resets missed between auto-ping ticks ([ce1e0c3](https://github.com/d0nj/9router/commit/ce1e0c3ce97316c2789be516f09e81798fd4c134))
* **quota:** handle unreported Ollama Cloud limits ([4a9d3ae](https://github.com/d0nj/9router/commit/4a9d3ae2e90cabe4066e980403208de1e6a9c8b4)), closes [#5025](https://github.com/d0nj/9router/issues/5025)
* **release:** bump root package version to 0.5.119 to match the tag ([33ec5f6](https://github.com/d0nj/9router/commit/33ec5f692d1eaf76f5fdd060740608c5166b00e0))
* **responses:** bound the deferred completion wait with a 3s watchdog ([fbcaa28](https://github.com/d0nj/9router/commit/fbcaa2828c0775503899c22df5e6bb04790758ec))
* **responses:** carry the streamed output items in response.completed ([#4307](https://github.com/d0nj/9router/issues/4307)) ([273f0c3](https://github.com/d0nj/9router/commit/273f0c32cd377ffa81823eaa50e43cfb1370a0a5))
* **responses:** time out stalled SSE when buffering JSON ([dbbb5c5](https://github.com/d0nj/9router/commit/dbbb5c57211a7e207c14cafa0325cc55f53d8296))
* **responses:** wait for real usage before emitting response.completed ([7111db3](https://github.com/d0nj/9router/commit/7111db3598bce6acc5028a40d04953a6fcfea9f7))
* **rtk:** don't mistake padded numbered lines for git-status porcelain ([590f766](https://github.com/d0nj/9router/commit/590f766b630495b6b679a441daf1e6a620c53080))
* **rtk:** stop lossy filters from dropping content the model needs ([7fa30cc](https://github.com/d0nj/9router/commit/7fa30cc31bb315f02683e0a63c837f9693d644e2))
* **runtime:** keep named exports when loading CJS deps from the runtime dir ([f0938ea](https://github.com/d0nj/9router/commit/f0938ea7151545837ae24e33577607a8cee0f90e))
* **runtime:** keep runtime installs local during global npm hooks ([e3139a4](https://github.com/d0nj/9router/commit/e3139a43033d5947cd8e24a554644144150a3325))
* **search:** allow the deployment-configured endpoint to be internal ([bb4d86d](https://github.com/d0nj/9router/commit/bb4d86d4d1fe44ba2ff6ec23e78e7518d907fcda))
* **search:** reset regex state between model matches ([5853a88](https://github.com/d0nj/9router/commit/5853a88a22f68119a8f491f22bfa0df54fcad542))
* **security:** bump undici to 7.30.1 and bind headroom to loopback ([08ef047](https://github.com/d0nj/9router/commit/08ef047f8c2ede799294ca4d3ccac4548f63452b))
* **sensenova:** add international site provider (token.sensenova.ai) ([14b27dc](https://github.com/d0nj/9router/commit/14b27dc716b209b9d1444b31aaa5254d9929eacc))
* **stream:** emit a single [DONE] sentinel in passthrough streams ([9ae6e14](https://github.com/d0nj/9router/commit/9ae6e14783f639b7ff0524fc16889647346ddb84)), closes [#5592](https://github.com/d0nj/9router/issues/5592)
* **stream:** exempt Ollama NDJSON streaming from the non-SSE guard ([a63ed18](https://github.com/d0nj/9router/commit/a63ed187968b444823b8108b575d55ddc19ac685))
* **stream:** fill missing tool-call ids and restore renamed tool names ([#4992](https://github.com/d0nj/9router/issues/4992), [#4986](https://github.com/d0nj/9router/issues/4986)) ([95c9d03](https://github.com/d0nj/9router/commit/95c9d03ed2fced1e01a1d0c6ba510f9b33c65f85))
* **stt:** dispatch live-API-only Gemini models over the Live WebSocket transport ([#4006](https://github.com/d0nj/9router/issues/4006)) ([fe347e4](https://github.com/d0nj/9router/commit/fe347e4ea522759199eaac9d2187777d04353a12))
* **stt:** use the Gemini Live wire protocol for audio uploads ([34a5192](https://github.com/d0nj/9router/commit/34a51924cd0afcd07683f6c00925f2d23f040c44))
* **stt:** use undici FormData so fetch serializes multipart correctly ([ec165e1](https://github.com/d0nj/9router/commit/ec165e1cb41e59dfa7b59aedfa339e2755b68bea))
* **synthetic:** validate keys against /v2/quotas and wire the test button ([402230e](https://github.com/d0nj/9router/commit/402230ed10d76096dcae4ccb4501048cb9cde5d5))
* **systemone:** restore backtick in Authorization template literal ([52331d5](https://github.com/d0nj/9router/commit/52331d50802bb13bc167c34dcf11df718817a653))
* **systemone:** unwrap Cloudflare's result envelope ([35b920c](https://github.com/d0nj/9router/commit/35b920c66709095e1cbb14e9b398fabfb93c15c3))
* **tailscale:** stop pgrep daemon probe matching its own /bin/sh wrapper ([4973acb](https://github.com/d0nj/9router/commit/4973acbe2732a3b3a0de0c502be5869b9012180f))
* **test:** add codebuddy-intl to OAUTH_TEST_CONFIG with tokenExists strategy ([45d42b8](https://github.com/d0nj/9router/commit/45d42b8066eb9c4b5179b3f1549c8dff62727e11))
* **tests:** isolate zed-native-auth DATA_DIR so it stops writing to the real DB ([fb30246](https://github.com/d0nj/9router/commit/fb30246ce769c31e2a6097c3c3d70c3b35239f28))
* **thinking:** add xhigh to claude-adaptive thinking levels ([7894f3d](https://github.com/d0nj/9router/commit/7894f3d36a3f03f35c7d283639617ec5a0d4a9ed))
* **thinking:** drop duplicate toGeminiThinkingLevel declaration from the merge ([39ebfdc](https://github.com/d0nj/9router/commit/39ebfdcdb6e9d8bdd529bf444508b11f8ee383f9))
* **thinking:** keep effort max for GPT-5.6 / GPT-6 on OpenAI Compatible nodes ([763fb68](https://github.com/d0nj/9router/commit/763fb687fa1afa595e23773b2eabb5d57a2b02e2))
* **thinking:** let a transport declare its thinking shape; nest reasoning on OpenCode Go /responses ([d07e5bc](https://github.com/d0nj/9router/commit/d07e5bc3fbfd80ba870e91acb2a93f40f6a58f9f)), closes [#3014](https://github.com/d0nj/9router/issues/3014)
* **thinking:** preserve explicit DeepSeek thinking budgets on compat nodes ([626a068](https://github.com/d0nj/9router/commit/626a0684a7a76fd9925f189dcc859735efbbb1de))
* **thinking:** preserve intent on OpenAI tool-result turns ([cff5328](https://github.com/d0nj/9router/commit/cff5328b89d0974d89c8c911e5464cbb026ee49b)), closes [#5171](https://github.com/d0nj/9router/issues/5171)
* **tls:** offer classical curve fallbacks by default ([bcab142](https://github.com/d0nj/9router/commit/bcab1426fdd08a3e00e34864d4acb05c9f7bfdf8))
* **token-saver:** keep Claude identity block first on OAuth nodes ([2328ec9](https://github.com/d0nj/9router/commit/2328ec94616334949e0003545acd5c661b055f49))
* **tools:** dedupe same-name tools for DeepSeek models ([#3333](https://github.com/d0nj/9router/issues/3333)) ([7f5bd15](https://github.com/d0nj/9router/commit/7f5bd15518f6599dc236596dc8c991bea9347f7b))
* **translator/claude:** keep a user turn whose only block is container_upload ([4f274c7](https://github.com/d0nj/9router/commit/4f274c7f2a8b315a2b99bdcfbd0abb6ca3a40c18))
* **translator:** always emit tool_result is_error for Zed Anthropic wire ([7372d38](https://github.com/d0nj/9router/commit/7372d38d7f7dda206b8168da32b730abff325bb6))
* **translator:** close no-input Claude tool calls with "{}" in the OpenAI stream ([f597cd2](https://github.com/d0nj/9router/commit/f597cd2d3ce5645ca29e3fcde4ef9099d69568dc))
* **translator:** convert image_url parts inside tool messages to Claude images ([9500965](https://github.com/d0nj/9router/commit/95009651275a6cee93ef7cb4db577a0eb5dd8a4a))
* **translator:** enforce Gemini protobuf type predicates on schema items and properties ([8db1f4a](https://github.com/d0nj/9router/commit/8db1f4ae58429a9d0c13449d3a9a72d9aafa89dc))
* **translator:** keep client billing header out of cached Claude system prompt ([971ae63](https://github.com/d0nj/9router/commit/971ae6389bbb9a0e19e6f099f5353cc8d30f86a6)), closes [#5739](https://github.com/d0nj/9router/issues/5739)
* **translator:** preserve all Gemini tool results and follow-up parts ([ef2af4d](https://github.com/d0nj/9router/commit/ef2af4defaf5b72af93964c0d565b5fca43b0aee))
* **translator:** retain Claude cache markers for DashScope targets ([a61b5a6](https://github.com/d0nj/9router/commit/a61b5a6f39cb65ab709d65fa20851c3c9af10a51))
* **translator:** return Claude messages for forced SSE JSON responses ([#4789](https://github.com/d0nj/9router/issues/4789)) ([1d4335d](https://github.com/d0nj/9router/commit/1d4335d44d94f18b4d8c1dde70db800c2600e88b))
* **translator:** stop emitting empty &lt;think&gt; markers into OpenAI content ([5d2cfbf](https://github.com/d0nj/9router/commit/5d2cfbf3c5449a736a8cc643b6ef8e73439e962a))
* **translator:** strip errorMessage and other non-standard schema keywords from Gemini tool schemas ([aafe300](https://github.com/d0nj/9router/commit/aafe3002265ed05a50c0246f46068cc78c43cd03))
* **translator:** uniquify duplicate tool_call_ids for Gemini ([#4532](https://github.com/d0nj/9router/issues/4532)) ([6e4f82d](https://github.com/d0nj/9router/commit/6e4f82db33cf944d544fb2c2c4d698a21c180616))
* **transport:** keep undici on 7.x so Node &lt; 22.15 keeps working ([94f141d](https://github.com/d0nj/9router/commit/94f141dd28edda74ed548d61f94ec8ba0727726a))
* **transport:** survive DPI-shaped networks on the claude provider ([736be95](https://github.com/d0nj/9router/commit/736be95716147a5cf8f1e99f9a2e8e8481d9c688))
* **tray:** report a tray that never started instead of claiming success ([8650b04](https://github.com/d0nj/9router/commit/8650b04611e98f6415853c8930953219e8ef1711))
* **tts:** accept server model and voice in self-hosted example ([ee32340](https://github.com/d0nj/9router/commit/ee3234003a4b3e0f665753c9ef9e39e24295dc8d))
* **tts:** clear unavailable account state after successful speech request ([688441c](https://github.com/d0nj/9router/commit/688441c9c661d2f0fedd0f4c3375d1a8be4ec9cd))
* **tts:** list public voices without dashboard self-fetch auth ([a4069da](https://github.com/d0nj/9router/commit/a4069daf0dc36299db7c869c8049cfa41a9e83ca)), closes [#1551](https://github.com/d0nj/9router/issues/1551)
* **tts:** use the OpenRouter speech endpoint ([689b213](https://github.com/d0nj/9router/commit/689b213810aaab4e64b9beddad87ead0a8e37aed))
* **tts:** use ttsConfig models and pass body voice to config-driven providers ([ca0a134](https://github.com/d0nj/9router/commit/ca0a13457880c8a2530891e9f9e34186fc200684)), closes [#5987](https://github.com/d0nj/9router/issues/5987)
* **ui:** connect explicit input IDs to their labels ([f8fd61a](https://github.com/d0nj/9router/commit/f8fd61aa66710d43a9e51f9069b62121484dd6a4))
* **usage:** display Claude output_tokens in request details ([fe0d1a2](https://github.com/d0nj/9router/commit/fe0d1a29d5b0ab19dfc33018f1884f3062b431a6)), closes [#3890](https://github.com/d0nj/9router/issues/3890)
* **usage:** fetch full request detail with session ([04f1fd8](https://github.com/d0nj/9router/commit/04f1fd83f8aefc9ac766b148224aa9b65ef5a461))
* **usage:** format billion and trillion token counts on usage charts ([6e3c16a](https://github.com/d0nj/9router/commit/6e3c16a1d744532273dddd3dc4ccc008bcb5ea1e))
* **usage:** forward `recurring` for codebuddy-intl quota packs ([#4422](https://github.com/d0nj/9router/issues/4422)) ([1fd208e](https://github.com/d0nj/9router/commit/1fd208e2b1c5d60ffa9baf09f62585fa4c14f125)), closes [#4362](https://github.com/d0nj/9router/issues/4362)
* **usage:** show MiniMax desktop lease usage ([201e81f](https://github.com/d0nj/9router/commit/201e81fb186332b839bcd832df90a182fd0a0329))
* **usage:** support /api/balance for ollama cloud quota tracking ([#5026](https://github.com/d0nj/9router/issues/5026)) ([31b8439](https://github.com/d0nj/9router/commit/31b8439bdf51858598aa4fd838e08e396a457cba))
* **usage:** token fallback for input_tokens rows and stable key masking in stats ([813a012](https://github.com/d0nj/9router/commit/813a0121b09c4181712a902e47e1ed418a88c473))
* **usage:** track exact Codex image token usage ([e10da16](https://github.com/d0nj/9router/commit/e10da16031cf1d327f84b88747f19219f9bfb4ec))
* **validate:** send x-opencode-session for opencode-go ([bf5c419](https://github.com/d0nj/9router/commit/bf5c41924aba4e914cea139d0113230986e0c05e))
* **vertex:** honor API-key project/location for Gemini 4 Argon ([#4821](https://github.com/d0nj/9router/issues/4821)) ([9c14191](https://github.com/d0nj/9router/commit/9c1419100c2c3db083e850f9572968d942fac7f9))
* **web-fetch:** migrate Firecrawl scrape to v2 ([e3b0ec5](https://github.com/d0nj/9router/commit/e3b0ec5fdf5da23937353ecc8b0d0ad4009625a4))
* **xiaomi-tokenplan:** update model list to current Token Plan catalog ([5e54377](https://github.com/d0nj/9router/commit/5e54377b0c923af6cf2445cf04399a96d139253e))
* **zed:** reject random bytes from the PKCS[#1](https://github.com/d0nj/9router/issues/1) v1.5 decrypt fallback ([25e6794](https://github.com/d0nj/9router/commit/25e679402b5302d460f92fcfccb6a7559028e466))
* **zed:** select the organization that holds the hosted-model plan ([ad91a20](https://github.com/d0nj/9router/commit/ad91a209e094617c50b673aae0d69eb9c2d76bd6))


### Performance Improvements

* **cli:** cut launcher startup ~2.5x by skipping machine-wide process scans ([9506a59](https://github.com/d0nj/9router/commit/9506a59c7f8b138cbeb1a8d2789a39252823dbbd))
* **providers:** make POST /api/providers O(1) and refuse silent key overwrite ([#4350](https://github.com/d0nj/9router/issues/4350)) ([239bcfc](https://github.com/d0nj/9router/commit/239bcfc568038653ada4bf9b7823f3726450ddfa))

## [0.8.1](https://github.com/d0nj/9router/compare/v0.8.0...v0.8.1) (2026-12-12)

### Bug Fixes

* **chatgpt:** rotate accounts on subscription sharing usage limit ([d64297d](https://github.com/d0nj/9router/commit/d64297d3d5ebf4405055af87dfcaa0938b2b6dbe))

# [0.8.0](https://github.com/d0nj/9router/compare/v0.7.0...v0.8.0) (2026-12-12)

### Features

* **chatgpt:** add ChatGPT token-sharing provider alongside legacy Codex ([a37d707](https://github.com/d0nj/9router/commit/a37d7078143e38150d2238d7397681afe17a8712))

# [0.7.0](https://github.com/d0nj/9router/compare/v0.6.0...v0.7.0) (2026-12-12)

### Features

* **codex:** align legacy fingerprint with desktop core and remove token-sharing login ([a20e108](https://github.com/d0nj/9router/commit/a20e10812316c478efd1f353ee705241df759538))
* **codex:** replace legacy OAuth with ChatGPT token-sharing sign-in ([629674b](https://github.com/d0nj/9router/commit/629674be671e84e6a538b8f2260f5dde1dfbf77b))
* **codex:** restore legacy login for backend-api inference, usage and reset credits ([8275b80](https://github.com/d0nj/9router/commit/8275b801d62c4690206054eabdbb7eb8675d2dd6))

# [0.6.0](https://github.com/d0nj/9router/compare/v0.5.129...v0.6.0) (2026-12-11)

### Bug Fixes

* **antigravity:** mirror native request identity and bound 429 re-sends ([2ed59a1](https://github.com/d0nj/9router/commit/2ed59a160f62646f96af0c31442fcb15d9a91ded))
* **antigravity:** preserve inline text attachments ([90e7293](https://github.com/d0nj/9router/commit/90e729315239f2a44985e2c9e93a26b7dd9214cb))
* **antigravity:** restore persisted Gemini tool signatures ([0e6fb26](https://github.com/d0nj/9router/commit/0e6fb267cb93679ae95c7550920bdf2d94e575bd))
* **antigravity:** strip agent fingerprints and drop empty system parts ([46acf3c](https://github.com/d0nj/9router/commit/46acf3c6ffc4566bee13a9492989ebb21faed888))
* **auth:** release 429 locks once usage shows quota is back ([d70dace](https://github.com/d0nj/9router/commit/d70dace44f86d7bb7d0c8712ab706c1a58afe8ba))
* **azure:** route requests to configured deployment pools ([0641ab7](https://github.com/d0nj/9router/commit/0641ab7571f53ae42d09e7ccacf08e712eab851a))
* **capabilities:** add GLM-5.4 (1M context, thinking cannot be disabled) ([25ec5b6](https://github.com/d0nj/9router/commit/25ec5b689acd37c26ff9e599dbdd087de4b96a27))
* **capabilities:** advertise the real Command Code output cap ([53e2553](https://github.com/d0nj/9router/commit/53e2553bfb6aa4490d55803546696a61d1602f5e)), closes [#5268](https://github.com/d0nj/9router/issues/5268)
* **capabilities:** GLM-5.4 accepts image, video and document input ([1c6051a](https://github.com/d0nj/9router/commit/1c6051a90038801092dc9220e1bad54f69f350e8))
* **capabilities:** honor the caps a user declares for a custom model ([0a7a433](https://github.com/d0nj/9router/commit/0a7a433e0f197f6461beef590c32078c341af6bc))
* **chatgpt-web:** send auth headers when downloading generated image files ([33d4997](https://github.com/d0nj/9router/commit/33d4997e7b63697e4c283f7e0b287f8f1020bc09))
* **claude:** align OAuth fingerprint and request shaping with the CLI ([85e9243](https://github.com/d0nj/9router/commit/85e9243fcb7c6aeef537cb9c2d984b1a366b748b))
* **claude:** keep CC native tool names unsuffixed when cloaking ([82d298f](https://github.com/d0nj/9router/commit/82d298f255cb9beb0d648380227197d9b4a8e7e8))
* **claude:** keep signed thinking across turns and signature format changes ([f62c8c0](https://github.com/d0nj/9router/commit/f62c8c04ff07045fbd7e87410bf6569a2f16d3f6))
* **claude:** recover usage locks reset outside 9router ([33d105a](https://github.com/d0nj/9router/commit/33d105a40b6eaa2a258da262075654fa8dc9af4e))
* **cli:** default Claude Code Sonnet to claude-sonnet-5-5 ([201f470](https://github.com/d0nj/9router/commit/201f47008dd73864254204a9be3d2cba8c3eb0c7))
* **codebuddy:** emit a single valid SSE completion ([84fac8c](https://github.com/d0nj/9router/commit/84fac8cef3826b4d7d5b4e2c90caf71ceb958501)), closes [#4640](https://github.com/d0nj/9router/issues/4640)
* **codex:** fail over on startup overload before committing the stream ([6677f5a](https://github.com/d0nj/9router/commit/6677f5abca30d9325ac87d4cd643984357b04355))
* **codex:** omit tool schema regex lookaround ([1eca47b](https://github.com/d0nj/9router/commit/1eca47b448952964c70a134122cce6ba89a160f7)), closes [#6040](https://github.com/d0nj/9router/issues/6040)
* **codex:** recover usage locks reset outside 9router ([64052a9](https://github.com/d0nj/9router/commit/64052a99455f96697f51c04263ab972919bc1865))
* **codex:** return image token usage to clients ([c430752](https://github.com/d0nj/9router/commit/c430752d1642a184dce8ebe23da6c40492252252)), references [#5905](https://github.com/d0nj/9router/issues/5905)
* **codex:** stop in-stream overloads from reaching clients as empty 200s ([33b7b0e](https://github.com/d0nj/9router/commit/33b7b0e758b58567f6fe8b1f0d386a46ffc61b26))
* **codex:** strip unsupported uniqueItems tool schema keyword ([9e44d6c](https://github.com/d0nj/9router/commit/9e44d6cc29ed9ecb29663ea02de71dab9184bc25))
* **commandcode:** seed zai-org/GLM-5.4 so it reaches /api/models and the Combo selector ([5cfa866](https://github.com/d0nj/9router/commit/5cfa866fffd0acbe493316bc16b7989b14dc4680))
* **deps:** bump vulnerable dependencies to patched versions ([63fffba](https://github.com/d0nj/9router/commit/63fffba8793d525bbab7cb173de3bb146a6f18dd))
* **fallback:** back off on provider quota wording the rules table missed ([89cc569](https://github.com/d0nj/9router/commit/89cc56984d7fbbb285274b6a480c5869fff9803e)), references [#5981](https://github.com/d0nj/9router/issues/5981) [#5982](https://github.com/d0nj/9router/issues/5982)
* **gemini:** preserve tool schema property names ([befb210](https://github.com/d0nj/9router/commit/befb210bf30296579d4f0d1293ddce5ec72a6585))
* **headroom:** use the pipx Python environment ([b0b0a4a](https://github.com/d0nj/9router/commit/b0b0a4acfaa917b541d6572a64c04b61ae3ce86e))
* **huggingface:** send fal-ai JSON through the Inference Providers router ([3155c4d](https://github.com/d0nj/9router/commit/3155c4da723d6ac5b005693132ee3c2e9427c7ab))
* **i18n:** persist dashboard language in browser ([3ecbfbe](https://github.com/d0nj/9router/commit/3ecbfbed2e5093b7a9acb084c03a9a742b339bc3))
* **kiro:** send TokenType in catalog refresh for API-key / external-IdP credentials ([ba2bbd6](https://github.com/d0nj/9router/commit/ba2bbd68f18747288e0dfbd8abc9fc3706e5d3ea)), references [#6000](https://github.com/d0nj/9router/issues/6000)
* **kiro:** treat auto as vision-capable and resolve aliases in capacity adapter ([3f10b90](https://github.com/d0nj/9router/commit/3f10b90c0fc83911ebff7440eafcc92c949bd1a1))
* **minimax:** configure the response header timeout for both regions ([3ae3a41](https://github.com/d0nj/9router/commit/3ae3a417d69721d5d996196b99a28084c4ab417a))
* **mistral:** route Vibe allowance via metadata.call_source ([e1dbbd8](https://github.com/d0nj/9router/commit/e1dbbd8235b73c51f590920c5635ab3fbdfccc21))
* **models:** publish limits for custom catalog gateways ([a0cf3dd](https://github.com/d0nj/9router/commit/a0cf3dd60f104e4bcfae6375554bfefaec9d73ea))
* **models:** show custom models in typed pickers ([c93b9db](https://github.com/d0nj/9router/commit/c93b9db3926682b6e582a7515e2ba618161a0fda))
* **muse-web:** seed __Host- cookies host-only so addCookies stops failing ([733afbf](https://github.com/d0nj/9router/commit/733afbf85ec2267a94cad639fa304d5b794a9c1d)), closes [#6016](https://github.com/d0nj/9router/issues/6016)
* **nvidia:** add minimax-m3.1-flash with openai thinkingFormat ([a7cbf25](https://github.com/d0nj/9router/commit/a7cbf2560538552ba7e527bb5ab7dbb22f5a31bf))
* **nvidia:** coerce string-typed tool schema constraints and drop minimax thinking ([4bdec1c](https://github.com/d0nj/9router/commit/4bdec1c8274758e8864f53253bc5c01b9c7ba871))
* **oauth:** catch network and parse errors in refreshKiroToken ([df51ed7](https://github.com/d0nj/9router/commit/df51ed774aecab3c156452cc96bcf750f67075c6))
* **opencode-go:** omit stop for Muse Ember 1.1 Free ([0ebbb1b](https://github.com/d0nj/9router/commit/0ebbb1b9f2e2ff71391c5fa3bab8924fef34588e))
* **pricing:** bill Claude at its published rates, synced from models.dev ([f87e3d0](https://github.com/d0nj/9router/commit/f87e3d0b2d4ec9834344d7206890f1d52082ad41))
* **providers:** lift OpenDesign Go chat-lane reasoning alias ([9fe7ccb](https://github.com/d0nj/9router/commit/9fe7ccb009385b0b80f409da7d7830af74d7b828))
* **proxy:** cap keep-alive and replay stale sockets on the proxy dispatcher ([efd3da3](https://github.com/d0nj/9router/commit/efd3da32d33bf20b6952c0b7527a2cb4cae43909))
* **quota:** handle unreported Ollama Cloud limits ([4a9d3ae](https://github.com/d0nj/9router/commit/4a9d3ae2e90cabe4066e980403208de1e6a9c8b4)), closes [#5025](https://github.com/d0nj/9router/issues/5025)
* **responses:** time out stalled SSE when buffering JSON ([dbbb5c5](https://github.com/d0nj/9router/commit/dbbb5c57211a7e207c14cafa0325cc55f53d8296))
* **rtk:** don't mistake padded numbered lines for git-status porcelain ([590f766](https://github.com/d0nj/9router/commit/590f766b630495b6b679a441daf1e6a620c53080))
* **rtk:** stop lossy filters from dropping content the model needs ([7fa30cc](https://github.com/d0nj/9router/commit/7fa30cc31bb315f02683e0a63c837f9693d644e2))
* **search:** allow the deployment-configured endpoint to be internal ([bb4d86d](https://github.com/d0nj/9router/commit/bb4d86d4d1fe44ba2ff6ec23e78e7518d907fcda))
* **stream:** exempt Ollama NDJSON streaming from the non-SSE guard ([a63ed18](https://github.com/d0nj/9router/commit/a63ed187968b444823b8108b575d55ddc19ac685))
* **stt:** use the Gemini Live wire protocol for audio uploads ([34a5192](https://github.com/d0nj/9router/commit/34a51924cd0afcd07683f6c00925f2d23f040c44))
* **tailscale:** stop pgrep daemon probe matching its own /bin/sh wrapper ([4973acb](https://github.com/d0nj/9router/commit/4973acbe2732a3b3a0de0c502be5869b9012180f))
* **tls:** offer classical curve fallbacks by default ([bcab142](https://github.com/d0nj/9router/commit/bcab1426fdd08a3e00e34864d4acb05c9f7bfdf8))
* **token-saver:** keep Claude identity block first on OAuth nodes ([2328ec9](https://github.com/d0nj/9router/commit/2328ec94616334949e0003545acd5c661b055f49)), references [#5756](https://github.com/d0nj/9router/issues/5756)
* **translator:** close no-input Claude tool calls with "{}" in the OpenAI stream ([f597cd2](https://github.com/d0nj/9router/commit/f597cd2d3ce5645ca29e3fcde4ef9099d69568dc))
* **tts:** clear unavailable account state after successful speech request ([688441c](https://github.com/d0nj/9router/commit/688441c9c661d2f0fedd0f4c3375d1a8be4ec9cd))
* **tts:** use the OpenRouter speech endpoint ([689b213](https://github.com/d0nj/9router/commit/689b213810aaab4e64b9beddad87ead0a8e37aed))
* **tts:** use ttsConfig models and pass body voice to config-driven providers ([ca0a134](https://github.com/d0nj/9router/commit/ca0a13457880c8a2530891e9f9e34186fc200684)), closes [#5987](https://github.com/d0nj/9router/issues/5987)
* **web-fetch:** migrate Firecrawl scrape to v2 ([e3b0ec5](https://github.com/d0nj/9router/commit/e3b0ec5fdf5da23937353ecc8b0d0ad4009625a4))
* **zed:** reject random bytes from the PKCS[#1](https://github.com/d0nj/9router/issues/1) v1.5 decrypt fallback ([25e6794](https://github.com/d0nj/9router/commit/25e679402b5302d460f92fcfccb6a7559028e466))

### Features

* **claude:** ride the Claude Code TLS wire to first-party Anthropic ([e7b88b3](https://github.com/d0nj/9router/commit/e7b88b3e486006c311f4d86036a0b3cc4a950d97))
* **dashboard:** add Reconnect to refresh an OAuth connection in place ([84b8896](https://github.com/d0nj/9router/commit/84b88962266cd41f7fe8dd3bad2b1c7d53662c63))
* **dashboard:** move provider status filter into the header ([5559125](https://github.com/d0nj/9router/commit/5559125abf758b14dc44aed25d4e4144db4a3642))
* **endpoint:** edit API key name and note ([7dc9233](https://github.com/d0nj/9router/commit/7dc923356904702066a4a25460001e37c3d75bc4))
* **endpoint:** per-key usage limits and expiry ([8c6fb55](https://github.com/d0nj/9router/commit/8c6fb55a844c746cb01ddfcf3c682cad8f97c891))
* **google-ai-plan:** add Google AI Ultra plan provider via Gemini Interactions ([a8dada6](https://github.com/d0nj/9router/commit/a8dada61db952f130bb5e0e9e6b2768a44d2a7c4))
* **google-ai-plan:** re-enable provider and add Flash-Lite capabilities ([d661a58](https://github.com/d0nj/9router/commit/d661a58a3f1976f6890e81eb97eeeccea560fbb0))
* **i18n:** translate combos and token-saver UI ([db7fe8b](https://github.com/d0nj/9router/commit/db7fe8b125e9bdad4ee74dbe9890325bc46967f3))
* **media-providers:** toggle provider connections from cards ([0e7592c](https://github.com/d0nj/9router/commit/0e7592cb8a5fc038dbda3b71ea80ae582cbdc534))
* **minimax:** discover MiniMax models live and keep their own limits ([bf0ad38](https://github.com/d0nj/9router/commit/bf0ad380ad79bce536ed13fa599b394d1bd54b93))
* **minimax:** support M4 on the direct API-key providers ([7bf4dac](https://github.com/d0nj/9router/commit/7bf4dac6fa21a92e9f165e535b883e051174385b))
* **oauth:** add OpenCode Console sign-in for Go and Zen ([3fd1242](https://github.com/d0nj/9router/commit/3fd1242cead5f0f565717b1e0b069db44cb51d3e))
* **opencode-go:** add Jev System One support ([78b8493](https://github.com/d0nj/9router/commit/78b84935d718c7fdd78c332c7d71c50b784ebebb)), closes [#5908](https://github.com/d0nj/9router/issues/5908)
* **providers:** prefill new connection name with next free index ([ae326ab](https://github.com/d0nj/9router/commit/ae326ab0753ddb5af39fc34422c455ffeaa31f1a))
* **rtk:** add pytest and go test filters that keep failures verbatim ([68e4d26](https://github.com/d0nj/9router/commit/68e4d26e9734338b9007da21083b6c4fd123148e))
* **rtk:** add upstream-safe normalization and exempt Read results ([7f62168](https://github.com/d0nj/9router/commit/7f6216808f1a6f7d08e439e06c52a381f7de3353))
* **search:** add Desearch web search provider ([99cbcc8](https://github.com/d0nj/9router/commit/99cbcc8afe444f15044bc876d34f044b05e766ca))
* **ui:** add a clear button to Input ([ec3120c](https://github.com/d0nj/9router/commit/ec3120ce577a6c4dcb7c1dcbc4e6aac301d94079))
* **usage:** restyle usage tables in liquid glass and sync selects ([2e06cdd](https://github.com/d0nj/9router/commit/2e06cddc190cd82102dd00ad7c068c18c06e04f3))
* **xai:** add Grok speech synthesis and file transcription ([daba1e0](https://github.com/d0nj/9router/commit/daba1e00eca6994c7963a7a798d514e8f01c54c9))

# v0.6.1 (2026-12-11)

## Features
- **Google AI Plan**: add the `google-ai-plan` (`gaip`) OAuth provider that serves Gemini 4 and Flash-Lite from a Google AI Ultra allowance through Gemini Interactions — PKCE + OIDC sign-in with a per-sign-in DPoP key bound to the refresh token, Gemini-shaped routing with thought signatures replayed across turns, a billing fence that sends only the plan bearer, Google's 429/403 error matrix, and a dashboard Test that probes the plan quota.
- **OpenCode Go / Zen**: add OpenCode Console sign-in (device code) as a second auth mode next to API keys; tokens refresh through the Console and the access token is used as the inference bearer.
- **MiniMax**: discover models live from the OpenAI and Anthropic model endpoints (cached 10 minutes per connection, static list as fallback), publish them in `/v1/models` with MiniMax's own output limits, and add MiniMax-M4 (1M context, 262144 output) plus M3.1 Flash to the API-key catalogs.
- **API keys**: per-key usage limits in USD or tokens per period (daily/weekly/monthly) and optional expiry — `/v1` answers `401 key_expired` / `429 quota_exceeded` with `x-should-retry: false`; edit a key's name and note, and see a usage meter on each key row.
- **TTS**: add Eleven v4 Turbo and Fish Audio Drama 3, and accept the voice from the request body.
- **Dashboard**: liquid-glass restyle across usage, endpoint, provider, combo, quota and CLI tool screens with polished mobile layouts; provider status filter moved into the header; clear button on inputs; new connections prefilled with the next free `<provider> <n>` name; toggle media provider connections from their cards.
- **i18n**: translate the Combos and Token Saver pages (vi, zh-CN, id, th), including placeholders, titles and aria labels.

## Fixes
- **Auth**: release a 429 lock as soon as a fresh usage read shows quota is back (reset or bought outside 9Router), and run Claude/Codex lock probes in the background while another account serves; 401/403 and soft failures keep the lock.
- **Claude**: probe the live OAuth usage endpoint to clear locks reset in claude.ai or Claude Code (at most once per connection every 5 minutes), and clear model locks after the dashboard reset consumes a grant.
- **Token Saver**: keep the Claude Code identity block first on single-block system prompts so OAuth-backed Anthropic nodes stop 429-locking Opus/Sonnet.
- **Codex**: hold the Responses handshake through `response.metadata` so an in-stream overload fails over or returns a real 503 instead of an empty 200; strip regex lookahead/lookbehind from tool schema `pattern` that Codex rejects.
- **Responses**: time out stalled upstream SSE while buffering a JSON reply and return a routable 504 so combos fall back (default 120s, `RESPONSES_JSON_IDLE_TIMEOUT_MS`).
- **OpenRouter**: route TTS through `/api/v1/audio/speech` and return the binary audio with the upstream content type.
- **OpenCode Go**: omit `stop` when forwarding requests to Muse Ember 1.1 Free so the upstream accepts clients that send stop sequences.
- **Headroom**: resolve the pipx venv before probing so extras detection and install target the right Python, and handle paths with spaces.
- **Security**: bump node-forge, dompurify, ws, cross-spawn and minimatch to patched versions; `npm audit` is clean for root and CLI.

# v0.5.131 (2026-12-09)

## Features
- **Claude**: ride the Claude Code TLS wire to first-party Anthropic — replay the captured ClientHello and handshake through wreq-js and write request headers in Claude Code's order and casing, falling back to the native path while wreq-js loads or when a TLS-inspecting proxy makes the handshake fail; bump wreq-js to 3.3.0 and reinstall a runtime copy below the declared floor instead of importing it.
- **xAI**: add Grok speech synthesis and file transcription.
- **Search**: add the Desearch web search provider.

## Fixes
- **Claude**: keep signed thinking across turns and signature format changes — recognise the CAIS/CAQS envelope, stop dropping signed-but-textless blocks Anthropic accepts, remember signatures issued through the gateway so a future format replays without a code change, keep signed thinking server-side for clients that only receive reasoning text, and resend once without restored blocks when Anthropic rejects them.
- **OpenDesign Go**: lift the chat-lane reasoning alias so `delta.reasoning` reaches OpenAI-shaped clients as thinking, matching the Responses lane.
- **Codex**: strip the unsupported `uniqueItems` tool schema keyword on dispatch; return image token usage in JSON, the final streaming done event and binary response headers.
- **Muse Web**: seed `__Host-` cookies host-only so Chrome stops rejecting the whole `addCookies()` batch with "Invalid cookie fields".
- **Mistral**: route Vibe-scoped keys through `metadata.call_source = "vibe_code"` so requests bill against `vibe_budget` instead of failing with HTTP 402 once `api_budget` is exhausted.
- **Tailscale**: probe the daemon with `execFileSync` so pgrep no longer matches its own `/bin/sh` wrapper on dash systems, restoring Enable and the watchdog.
- **TTS**: fall back to `ttsConfig.models` and forward the body voice for config-driven providers such as Fish Audio, and clear the unavailable account state after a successful speech request.
- **STT**: use the Gemini Live `BidiGenerateContent` wire protocol for audio uploads — stream PCM as `realtimeInput.audio`, wait for the `setupComplete` ack, close with `audioStreamEnd`, and register `gemini-3.5-transcribe-live` with TEXT response modality.
- **HuggingFace**: send fal's own JSON through the Inference Providers router for `fal-ai` paths while self-hosted endpoints keep the legacy `{ inputs }` payload and binary reply.
- **Kiro**: send `TokenType` in catalog refresh for API-key and external-IdP credentials so the live catalog populates instead of falling back to the static one.
- **Capabilities**: GLM-5.4 accepts image, video and document input; honor the capabilities a user declares for a custom model by reading the `customModels` kv scope server-side and applying only explicit booleans.
- **Models**: show registered custom models in typed pickers by filtering the catalog and registrations by the requested kind before deduplicating.
- **Fallback**: back off on provider quota wording the rules table missed — `rate_limit_exceeded`, tokens/requests per minute and "exceeded your current quota" now lock the model and skip the throttled member instead of retrying it for the whole quota window.
- **Proxy**: cap keep-alive and replay stale sockets on the proxy dispatcher.

# v0.5.128 (2026-12-05)

## Features
- **RTK**: add pytest and `go test -json` filters that keep failures verbatim (whole FAILURES/ERRORS section, every line of a failed test, package and build errors) while dropping passing output; normalize ANSI/OSC, carriage-return redraws and trailing blanks upstream-style, and exempt Read/read_file/view results so a later Edit still matches the bytes on disk.
- **Dashboard**: add Reconnect to an OAuth connection — rerun the provider login and write the new tokens onto the same row, keeping id, name, priority, settings and clearing stale errors and locks.
- **OpenCode Go**: register `jev-1.14` as a System One model and route `/v1/systemone` through the Go lane.

## Fixes
- **Claude**: keep one device and account uuid per connection — the uuid read from the OAuth profile, cached 12 hours — so a token refresh no longer looks like a new machine, and UA, entrypoint and billing stay identical.
- **Claude**: add the Claude Code identity line for other clients, keep native tool names unsuffixed, and close empty tool calls with `"{}"`.
- **Claude**: drop what Anthropic 400s on — forced `tool_choice` with thinking, `top_k`, invalid `top_p` — falling back to `auto` where thinking cannot be disabled.
- **Claude**: advertise 2.1.337 and its measured betas, keep `Accept: application/json` while streaming, and lock a unified 429 only for its real reset window.
- **Pricing**: bill Claude at its published rates (Sonnet 5.5 cache reads, Fable 5.1, Opus 5/4.8/4.7, Mythos 5.x), bill 1-hour cache writes at 2x input, apply the long-context tier, and keep models.dev costs in the daily catalog sync.
- **Command Code**: seed `zai-org/GLM-5.4` so `/api/models` and the Combo selector list it, and advertise the enforced 200K output cap instead of 384K on the generic fallback.
- **NVIDIA NIM**: coerce string-typed numeric schema constraints so tools no longer return an empty completion, drop `thinking` for minimax, and add `minimax-m3.1-flash` with the OpenAI thinking format.
- **Antigravity**: mirror native request identity (`trajectory_id`, step labels, Claude tool-result turns), bound upstream 429 re-sends and answer an identical refused body locally, preserve inline text attachments with their charset, restore persisted Gemini tool signatures, and strip Claude Code/Codex/ZCode identity lines that trigger fake 429s.
- **Codex**: hold the Responses handshake so a startup overload can rotate accounts before the stream is committed, and probe the usage endpoint to clear locks reset outside 9Router.
- **Kiro**: treat `auto` as vision-capable, resolve provider aliases in the capacity adapter, and catch network/parse errors in `refreshKiroToken` instead of returning an empty 500.
- **Gemini**: walk schema nodes and property maps separately so a parameter named `required`, `items` or `properties` is no longer dropped, and keep only fields the proto defines.
- **Stream**: exempt Ollama's native NDJSON streaming from the non-SSE guard, so `ollama.com/api/chat` streams again while HTML error pages stay blocked.
- **TLS**: default to `X25519:P-256:P-384` so networks that reset the PQ-hybrid ClientHello still connect; `NINEROUTER_TLS_ECDH_CURVE` still wins.
- **Azure**: add opt-in deployment pools — publish every active deployment in `/v1/models` and route a request to the connection that serves it.
- **CodeBuddy**: emit exactly one `[DONE]` and normalize finish reasons without inventing success after an upstream error.
- **MiniMax**: configure the response-header timeout for both Code regions and surface a connect timeout as a timeout, not a client abort.
- **Models**: publish context and output limits for custom catalog gateways, recognize hyphenated GLM ids, and bump the catalog schema so the next sync repopulates them.
- **Quota**: classify unreported Ollama Cloud limits as unknown, exclude them from bulk enable/disable, and keep undated accounts in order when sorting by reset time.
- **Search**: let the deployment-configured SearXNG endpoint (loopback or private network) pass the SSRF guard while client-supplied URLs and redirects stay re-validated.
- **Web Fetch**: move Firecrawl scraping to v2 and reject the unsupported plain-text format locally.
- **Zed**: require the PKCS#1 v1.5 fallback to yield 16+ printable ASCII characters, so random bytes are no longer accepted as an access token.
- **CLI**: default Claude Code Sonnet to `claude-sonnet-5-5` ahead of the 4.5 retirement.
- **Dashboard**: persist the chosen language in the browser and fall back to the cookie, then English.
- **Build**: re-export `getCodexUsage` so the CLI build resolves the import used by Codex quota recovery.

## [0.5.129](https://github.com/d0nj/9router/compare/v0.5.128...v0.5.129) (2026-11-27)

### Bug Fixes

* **antigravity:** restore persisted Gemini tool signatures ([fe19cd2](https://github.com/d0nj/9router/commit/fe19cd2c702c586493bdc1c9ae39e3fd3d931818))

# v0.5.128 (2026-11-26)

## Features
- **Providers**: merge upstream `v0.5.123` — OpenDesign Go, DeepRelay and QwenCloud join `zcode`/`awsquick`, plus Codex GPT 6.2 Sol/Astra, ElevenLabs live TTS models, NVIDIA NIM embeddings with `input_type`, the Kiro CreateResponse fallback on 429, and Antigravity Gemini 4 Hydrogen with 1M-output CONTINUATION hops

## Fixes
- **Antigravity**: adopt upstream's tier resolution, client identity (Hub 2.33.0) and fake-429 fixes, keeping this fork's native Gemini `thinkingLevel` and thinking-off tier selection for quota routing
- **Providers**: keep `awsOidcFetch` for AWS SSO OIDC refresh so Kiro IDC and AWS Quick still connect behind RST-shaped networks

# v0.5.127 (2026-11-23)

## Fixes
- **AWS Quick OAuth Refresh & Quota**: wire `AWSQuickExecutor.refreshCredentials` (which was inheriting `BaseExecutor`'s no-op `return null`), classify permanent `invalid_grant` / revoked refresh token errors in `refreshAwsQuickToken` via `classifyOAuthRefreshError`, and surface unrecoverable refresh errors cleanly from `/api/usage/[connectionId]`

# v0.5.126 (2026-11-23)

## Features
- **AWS Quick Quota Tracker**: add `awsquick` to the Quota page via `features.usage` / `features.usageApikey`, fetching `POST /integration/quick-work/user-info` (`{"excludeUserInfo": true}`) with `GET /agenticmetering/v1/get-available-entitlement-units` fallback to display Monthly (`units`), Session, and Overage quotas with reset countdowns and plan labels

# v0.5.125 (2026-11-23)

## Fixes
- **AWS Quick**: detect `usageLimitExceeded` / `BLOCKED_*` `usageSummary` entitlements and other stream/non-stream error frames, peek the initial stream before returning HTTP 200 so pre-content failures become proper HTTP 429/403/502 errors with `resetsAtMs` (triggering account/combo fallback instead of ending OpenAI SSE streams without `finish_reason`), and return structured `{ status, message, resetsAtMs }` from `parseError`

# v0.5.124 (2026-11-22)

## Fixes
- **AWS Quick**: merge `messageStop` and `metadata.usage` into the terminal OpenAI SSE chunk so `stream.js` records real `IN`/`OUT` token counts instead of `OUT 0 · estimated: true`, normalize streamed `tool_calls` indices sequentially from `0`, and enable `display: "summarized"` for adaptive thinking so reasoning streams without multi-second TTFT stalls

# v0.5.123 (2026-11-22)

## Fixes
- **AWS Quick**: satisfy the DataPlane's `system[0]` 128-char prefix allowlist so `bedrock-proxy` / `bedrock-proxy-stream` requests succeed instead of returning `"This client is not supported for this request."`, merge parallel tool results into one user turn, map `reasoning_effort`/thinking and `reasoningContent` deltas, preserve `contentBlockIndex` on streamed tool deltas, and omit unsupported `temperature`/`top_p` on adaptive-thinking models

# v0.5.122 (2026-11-22)

## Fixes
- **AWS Quick**: decode `application/vnd.amazon.eventstream` binary stream frames and `eventType`/`payload` events, add `x-amzn-quick-atype: ufg`, omit `apiType` on streaming requests, unwrap `responseBody`, and surface `AccessDeniedException` / string `responseBody` errors instead of returning empty 0-token completions

# v0.5.121 (2026-11-22)

## Fixes
- **AWS Quick OAuth**: authorization codes are JWTs, so the generic `/exchange` handler was misclassifying them as pasted access tokens and saving a dead `access_token` connection; they now go through the provider's token exchange and keep the discovered tenant URL

# v0.5.120 (2026-11-22)

## Fixes
- **Next.js**: bump to 16.4.6 (and `eslint-config-next` to match) for the upstream security fixes
- **AWS Quick OAuth**: fall back to `oidc.<region>.api.aws` when the legacy `oidc.<region>.amazonaws.com` endpoint is unreachable, add a 15s timeout, and surface the underlying network error in the message
- **AWS Quick OAuth**: use native undici for AWS SSO OIDC calls so the patched fetch dispatcher cannot trigger `ECONNRESET`, and register the public client with the `127.0.0.1` loopback redirect AWS requires
- **AWS Quick OAuth**: fix the two-stage sign-in — the first loopback callback carries only the tenant URL, so it is now resolved into the OIDC authorize URL (with the registered `client_id`) before exchanging the second callback's code; a manual paste path works when 9Router runs away from the browser
- **CI**: build and publish only on `v*` tags, amd64 only, with a Buildx cache and no upstream workflows

## Features
- **AWS Quick**: add the `awsquick` (`awsq`) provider with a full sign-in flow — Quick discovery page → loopback callback (captures the tenant DataPlane URL) → AWS SSO OIDC authorization code + PKCE → token exchange and refresh — plus routing through the tenant Bedrock proxy (`/integration/quick-work/bedrock-proxy` and `-stream`) with the exact Quick desktop headers; the catalog covers the Claude, Nova, GPT, Gemma and regional inference-profile models observed in the app
- **Gemini 4 Hydrogen**: add the Gemini API model and Antigravity low/medium/high/xhigh tiers, with high as the default alias; route each tier against its own quota and preserve xhigh thinking on the Gemini wire

# v0.5.123 (upstream, 2026-11-22)

## Features
- **Antigravity**: add Gemini 4 Hydrogen in low/medium/high/xhigh tiers plus a bare alias resolving to high, and track the tiers in the usage quota list; run CONTINUATION hops so a `max_tokens` above 64K can reach 1M output in one turn. Hydrogen is the only Gemini 4 model with an xhigh thinking level, so `xhigh` is advertised for Hydrogen only and downgrades to `high` on Carbon/Argon.
- **Antigravity**: lead every generation request with the official 2.33.0 agent identity inside `systemInstruction`, keeping the client's own prompt after it and skipping the block when the prompt already carries it, so AG MITM traffic is not duplicated.
- **Kiro**: fall back to CreateResponse (`/v1/responses`) when `/generateAssistantResponse` answers 429 `USER_REQUEST_RATE_EXCEEDED` — conversation state, tool results, images, tool specs and thinking config are converted, and both streaming and non-streaming clients keep working (`NINEROUTER_KIRO_CREATE_RESPONSE=auto|always|off`). The bearer token only follows the connection region when it is a Kiro-served runtime region.
- **OpenDesign Go / DeepRelay**: add OpenDesign Go (OpenAI, Anthropic and Responses lanes over one `sk-amr` key, credits parsed as BigInt, quota read through a control key that is stripped from API responses) and DeepRelay (wallet balance, hourly burn rate and best-effort spend history) with quota tracking; Synthetic quota now also reports the subscription, hourly search and weekly pool from `/v2/quotas`.
- **Codex**: add GPT 6.2 Sol and Astra with their `[1m]` variants.
- **ElevenLabs**: offer the current TTS models (v4, v4_turbo, flash v2/v2.5, multilingual v2, v3) and `scribe_v3` for STT, load the TTS list live from `/v1/models` with a 24h per-key cache, honor the OpenAI-style `voice` field, and pass `response_format`, `language`, `voice_settings`, `seed`, text normalization and pronunciation dictionaries through. ElevenLabs 400/404/422 answers stay request-scoped instead of locking the account.
- **NVIDIA NIM**: register the 8 live embedding models and support `input_type` (`query`/`passage`) for the asymmetric ones, with a dashboard select rendered only for models that declare it.
- **Token Saver**: add the REA allow prompt toggle — strips the built-in security-policy paragraphs from CLI system prompts and appends shared REA guidance for every wire format (claude/openai/responses/gemini/kiro); fail-open, idempotent and off by default.

## Fixes
- **Kiro**: identify as Kiro IDE 1.4.154 on inference, token refresh, model catalog, usage, profile lookup and API-key validation — Kiro's client-version gate rejected the old `kiro-ide/1.0.0` / `KiroIDE-0.10.32` identities with "This version of Kiro is no longer supported" (#5613). All callers now share one identity builder, so they cannot drift apart again.
- **Antigravity**: correct the model ids and thinking tiers — Carbon, Argon and Hydrogen default to high and Claude 5.5 to medium, Sonnet/Opus 5.5 gain their `max` tiers, the Gemini 4 Neon family is added, and quota lookups, MITM slots and CLI menus follow the new ids.
- **Antigravity**: align the client identity with the live Hub (2.33.0) and keep the incoming User-Agent shape, so `antigravity/hub/<version>` keeps its `hub/` segment and platform suffix; streaming calls carry `Accept: text/event-stream` again.
- **Antigravity**: stop the fake 429s — remove the seven Hermes Agent prompt lines and rewrite the OpenClaw header that make the backend answer a request-scoped 429 with quota available, classify a bare 429 as a request-scoped 400 instead of quota exhaustion, read upstream error bodies once on the DNS-bypass path, and retry a refused prompt with its system text moved into the first user turn.
- **Antigravity**: resolve the dashboard model list from the per-account `v1internal:fetchAvailableModels` catalog with the Hub fingerprint headers, falling back to the static registry rows.
- **Cloudflare AI**: drop the Workers AI models retired on 2026-11-20 (HTTP 410) plus the ids that never existed in the live catalog, and add the recommended replacements (`deepseek-v4.1-flash-1017`, `gemma-4-26b-a4b-it`, `qwen3.8-27b`, `glm-5.3`, `gpt-oss-120b/20b`, `llama-4-scout-17b-16e-instruct`); add the `clef`, `clef-omni` and `clairic` System One models with a custom `upstreamModelId`.
- **System One**: unwrap Cloudflare's `result` envelope so answers reach clients and usage is recorded for Cloudflare models.
- **Translator**: strip the per-turn `x-anthropic-billing-header` line from system text before it is merged into the cached Claude prompt, so a session's prompt cache is no longer split in two (#5739).
- **Alibaba Token Plan**: add claude/openai transports for `alitp-intl` and `qwencloud` to skip translation, handle the cache accounting pattern in `mergeUsage`, canonicalize usage in `formatDoneLine`, and add 10 models (`qwen4-max`, `glm-5.3`, the deepseek variants) with provider-specific capabilities.
- **NVIDIA NIM**: advertise tools and the 1M window for hosted Nemotron 3 Ultra, which accepts a 1M prompt and completes tool-calling rounds.
- **Kimi**: recognize the `k3.1-pro` and `k3.1-pro-highspeed` Code ids with the K3.1 Pro profile (1,048,576 context, 131,072 output, thinking, vision and video input).
- **Mistral**: emit a string `text_delta` for array content chunks and route thinking parts to `thinking_delta`, so Claude-format clients stop receiving arrays and leaked reasoning; advertise the 1M window for the native Large 4 ids.
- **OpenCode Go**: send `x-opencode-session` on the key-validation probe, derived from the key with SHA-256 and never logged, so wrong keys no longer look valid.
- **Qoder**: sign image uploads over the ASCII multipart length while the body-integrity headers keep describing the binary body, so uploads no longer return 403.
- **Models**: strip a trailing thinking-level override like `(max)` from combo seats before the capability lookup, and add the missing OpenCode free models with a live resolver for their catalog windows.
- **Usage**: format billion and trillion token counts with K/M/B/T units and boundary promotion, so labels no longer overflow the chart axis (#5670).
- **Proxy Pools**: upload the Cloudflare worker as a hand-built multipart body with an explicit boundary and Content-Type, instead of a `FormData` the patched fetch serialized as `[object FormData]` (415); add the missing id on the status filter select.
- **CLI Tools**: configure Pi model input, reasoning and thinking-level maps from `/api/models` caps while leaving unsupported levels unset; offer commandcode and claude live catalogs in the Combo and CLI-tool pickers from one shared provider list.
- **i18n**: translate the leftover Vietnamese quota labels, status messages and auth hints to English.

# v0.5.119 (2026-11-11)

## Features
- **Synthetic**: add Synthetic (`syn`) — OpenAI-compatible upstream on `api.synthetic.new` with the always-on `hf:` models as a static fallback, model passthrough, live model discovery, and a usage tracker reading `GET /v2/quotas`
- **Claude**: add Claude Fable 5.2 ($8/$40) as the Fable flagship and `claude-haiku-5-5` ($0.10/$0.50, 1M/128K); the advertised Claude Code version now auto-tracks the latest npm release (floor 2.1.322, pin with `CLAUDE_CLI_VERSION`), and the dashboard lists live models through the OAuth bearer
- **Antigravity**: add Gemini 4 Carbon in low/medium/high tiers plus a bare alias resolving to medium, and track the tiers in the usage quota list
- **CommandCode**: add `google/gemini-4-carbon` and `claude-fable-5-2`, and resolve the model list from the CLI's live catalog (`GET /provider/v1/models?view=client`) in the dashboard and `GET /v1/models`
- **ClinePass**: add a quota tracker mapping the five-hour/weekly/monthly plan windows into the usage-limits dashboard
- **Proxy Pools**: All/Enabled/Disabled status filter and Shift+click range selection; bulk actions and Select All now target only visible rows
- **Models**: `/v1/models` publishes `thinking_levels`, and opencode settings derive the effort variants from the same source

## Fixes
- **Transport**: keep undici on 7.30.2 — undici 8 requires Node 22.19+, so 0.5.116 crashed every outbound `fetch` on older runtimes (`createZstdDecompress.bind` is undefined below Node 22.15). 7.30.2 carries the same security fixes and the stale-socket/happy-eyeballs transport work.
- **Node floor**: declare `engines.node >= 20.18.1` in both packages (the root manifest had none, the CLI claimed `>=18`).
- **SenseNova**: add `sensenova-intl` provider on `token.sensenova.ai` for international keys (the `.cn` host returns 401 Forbidden for them)
- **Claude**: retire Fable 5.1 from the claude, GitHub Copilot and OpenCode Zen catalogs now that 5.2 replaces it; the capabilities and pricing rows stay so an existing `claude-fable-5-1` config still translates and bills correctly
- **Claude**: rename `tool_reference` blocks when cloaking tools, so tool search stays enabled instead of 400-ing and resending every definition each turn
- **Pricing**: bill gemini-4 models at their real rate ($2/$10 instead of the generic `gemini-*` $0.50/$3.00) across commandcode, antigravity and vertex ids
- **Stream**: emit a single framed `[DONE]` sentinel in passthrough streams instead of `data: [DONE]data: [DONE]` (strict SSE clients errored out)
- **OpenCode**: keep the selected Proxy Pool on the wreq-js transport, with the session cache keyed by proxy so rotation takes effect; retry the free-lane "overloaded" 429 with backoff and drop rejected session ids
- **Qoder**: keep catalog entries marked `enable:false` (still usable in the IDE) and sync upstream display names
- **Codex Image**: send GPT Image edits to the native `images/edits` endpoint, and fall back to `gpt-5.6-terra` when the account rejects `gpt-6-sol` before it locks the model
- **Codex**: advertise Codex CLI 0.167.1 — the backend rejects `0.159.0` identities with 400
- **STT**: build multipart bodies with undici's `FormData` so fetch serializes the file and model fields instead of sending `[object FormData]`
- **Muse Web**: accept Cookie-Editor JSON exports for credentials, normalized on read
- **Fal**: validate new API keys through the model catalog instead of failing with "Provider validation not supported"
- **NVIDIA NIM**: strip the params NIM 400s on, enable `dropClientMetadata`, cap the connect timeout, add the current catalogue, and cool down degraded clusters for 15m
- **Compatibility**: advertise zstd only when the runtime can decode it (Node < 22.15 returns raw compressed bytes)
- **Translator**: always emit `tool_result.is_error` for the Zed Anthropic wire, which 400s without it
- **Translator**: show SearXNG in the combo Web Search model picker by deriving the no-auth list from the full registry
- **Antigravity**: drop `~optional` from tool schemas (400 Unknown name)
- **Quota**: catch a Claude reset missed between auto-ping ticks and retry it after the failure cooldown
- **Routing**: route bare `claude-*` ids to Claude OAuth when no anthropic connection is active
- **Usage**: display Claude `output_tokens` in request details instead of 0
- **Synthetic**: validate keys through `/v2/quotas` (the public `/openai/v1/models` answers 200 for any Bearer value, so a revoked key was stored as valid) and route the Test button through `validateUrl` instead of answering "Provider test not supported"
- **Xiaomi Token Plan**: replace the retired catalog (`mimo-v2.5-pro/flash`, `mimo-v2-pro`, `mimo-v2-omni`, `mimo-v2-tts` and the `mimo-v2.5-pro-claude` alias) with `mimo-v2.6-pro`, `mimo-v2.6-flash`, `mimo-v2.5-asr` and the three TTS variants, whose ids resolve upstream
- **Usage**: show usage for a MiniMax Code desktop lease connection (`authType: "mcode-lease"`) in Provider Limits and the usage route, and forward `authType` through the dispatch so lease mode is detected instead of answering "Usage API not implemented"
- **Dashboard**: replace the custom model capability toggle with an explicit Model type selector (Chat / LLM by default) — enabling Speech to text no longer flips a chat model to STT and drops it from Available Models (#5602)
- **UI**: link explicit input ids to their labels

# v0.5.116 (2026-11-08)

## Features
- **CommandCode**: align data bridge with official CLI v1.88.5 and add credential auto-import
- **Antigravity**: track and display a separate Gemini 4 Argon weekly/session quota
- **Codex Image**: add GPT Image 2.6 models (`gpt-image-2.6-flare`, `gpt-image-2.6-sunburst`)
- **SenseNova**: add `sensenova-6.8-flash` and `glm-5.3`

## Fixes
- **Transport**: claude provider survives DPI-shaped networks (happy-eyeballs, undici 8, configurable TLS curve)
- **Lazy Runtime**: fix lost named exports when loading CJS deps from the runtime dir
- **OpenCode Go**: send Claude reasoning on the Messages transport
- **Codex Image**: use native OAuth image generation safely
- **Thinking**: keep thinking config on OpenAI tool-result turns (#5171)
- **OpenCode Free**: alias "terminal" tool names the free tier 429-rejects (#5319)
- **TTS**: list public voices without dashboard self-fetch auth (#1551)
- **Translator**: retain Claude cache markers for DashScope targets (#2069)
- **CLI**: launcher startup ~2.5x faster via PID-file process handling
- **Gemini**: send concrete MIME for remote images instead of `image/*`
- **Translator**: keep all Gemini tool results and follow-up parts (#2393)
- **Codex Image**: drop `reasoning.effort` on tool requests, surface real upstream errors
- **CLI**: ship `deepseek-pow-hash.js` next to the PoW worker (#5460)
- **Web Fetch**: forward the selected output format to Jina and Tavily (#2239)
- **Kiro**: stop splicing unserved regions into service hostnames; add `KIRO_INTEGRITY_GATE=off`
- **Thinking**: preserve explicit DeepSeek thinking budgets on compat nodes (#5108)
- **Tray**: report a tray that never started instead of claiming success
- **Fetch**: stop reusing dead keep-alive sockets silently dropped by upstream edges
- **CodeBuddy**: preserve client system prompts and sanitize CLI agent identity (intl WAF)
- **OpenCode Go**: use current inference endpoints (`/zen/go/v1` retired)
- **CLI Tools**: Add All Active Models now includes no-auth, alias and custom models (#5449)
- **Runtime**: pass `--global=false` so npm hooks can't create stray global installs (#5443)
- **Dedupe**: drop `tool_reference` blocks naming tools stripped by MCP dedupe (z.ai 400)

# v0.5.112 (2026-10-28)

## Features
- **MiniMax Code**: add lease auth mode that rides the desktop app's sign-in through a named-pipe/unix-socket broker (length-prefixed JSON protocol, broker-owned token refresh — no refresh token held locally since MiniMax tokens are single-use), with a dashboard lease button and usage attribution
- **Nace Drex**: add the `nace` provider to the System One lane with `drex`, `drex-v2.0` and `drex-max`
- **CommandCode**: align request headers with the official CLI 1.88.0 through a shared `commandCodeHeaders` service
- **Codex**: add `gpt-6.1-terra` (responses-lite lane, GPT-6-Lite thinking levels)

## Fixes
- **NVIDIA NIM**: normalize assistant `reasoning` aliases to `reasoning_content` before forwarding, avoiding NIM's duplicate-field 400 when clients send both.
- **Lazy Runtime**: make the on-demand wreq-js/playwright-core installer work inside published builds — fetch `createRequire` at runtime instead of the bundler-stubbed static import, mark the runtime-dir `import()` calls `webpackIgnore` so file URLs are not captured as bundle chunks, anchor npm to the runtime dir with a minimal `package.json`, and wipe + reinstall once when npm exits 0 on a partially-extracted package (#5245)
- **Docker**: bake `wreq-js` and `playwright-core` into the runner image's `node_modules` (builder-stage isolated install) so OpenCode Free resolves without runtime downloads (#5245)
- **Chat**: surface upstream SSE `error` frames in non-streaming responses — answer with the upstream status (4xx/5xx) and message instead of swallowing them into a generic 502
- **Translator**: enforce Gemini protobuf type predicates on schema `items` and `properties` instead of forwarding shapes the upstream would silently mistype
- **Providers**: keep full `LLM|id|secret` (Muse) key strings opaque in bulk-add instead of splitting on the first pipe into name/key, auto-naming them LLM 1, LLM 2, …
- **DeepSeek**: replace the vendored PoW hash implementation with a noble-hashes keccak port (DeepSeekHashV1, SHA3-256 with round 0 skipped), shrinking `deepseek-pow-hash.js` by ~430 lines
- **GitHub Copilot**: apply Claude 5.5 thinking rules to Copilot's dotted model ids (`claude-opus-5.5*`, `claude-sonnet-5.5`) and make `claude-haiku-5.5` adaptive-only on its Anthropic-native shim, whose budget-shaped thinking comes back 400

# v0.5.111 (2026-10-26)

## Features
- **Ollama**: add `ollama-local` TTS provider serving the Phonon family (15 tags, 38 preset voices), normalizing the requested format to wav/pcm, falling back to an installed tag and the `default` voice, and wrapping raw PCM in a WAV header so the dashboard can preview it
- **Ollama**: add `ollama-local` embedding adapter for `/v1/embeddings`, normalizing a saved host that carries a `/v1` or `/v1/embeddings` suffix and sending a bearer token only when an API key is configured; catalog the 14 embedding model families with their dimensions
- **Providers**: add Runcrate (`rc`) — OpenAI-compatible upstream serving DeepSeek, GLM, Qwen and gpt-oss models, validated through `GET /api/v1/billing/balance` because the public `/v1/models` answers 200 for any key
- **CommandCode**: add Kimi K3.1 Pro to the catalog with the upstream id kept verbatim, riding the existing NDJSON `/alpha/generate` lane
- **OpenCode Go**: add Kimi K3.1 Pro on the chat lane with vision/video input, 1,048,576 context, 131,072 max output and dedicated K3 pricing

## Fixes
- **CLI Tools**: stop the Pi card from resetting every `contextWindow`/`maxTokens` in `~/.pi/agent/models.json` on Apply, add per-model context-window and max-output selectors, and sanitize corrupt cap values instead of writing them back
- **CLI Tools**: treat `name === id` as unset on Apply so a hand-edited Pi model label is no longer overwritten
- **OpenCode**: normalize a caller tool that collides with the OpenCode fingerprint in place (keeping the caller's name and adopting the fingerprint schema) instead of aliasing it to `<name>_client` and restoring it on the response (#4971, #5011)
- **OpenCode Free**: restore the free tier by sending the TLS ClientHello the upstream accepts (via optional `wreq-js`, fail-open to native fetch), minting session ids from the current time instead of a sha256 digest, and always pairing the CLI `<env>` system marker with a declared tool list
- **OpenCode Free**: cap the published context window of `oc/deepseek-v4.1-flash-free` at 330k so clients compact before the backend's limit (#5097)
- **Translator**: convert `image_url` parts inside `role:"tool"` messages to Claude image blocks instead of forwarding them verbatim and failing with a 400 (#5125)
- **Headroom**: compress only text leaves and copy them back into the original fields, preserving native Claude documents, tool-use ids/inputs, tool results, signed thinking, citations and cache controls (#4670)
- **DeepSeek**: send `deepseek-flash` upstream for `deepseek-v4.1-flash`, whose catalog id the API rejects (#4940)
- **Claude**: keep adaptive thinking for Haiku 5.5 and downgrade to `enabled/10000` only below major version 5 (#5183)
- **Thinking**: keep `reasoning_effort: max` for GPT-5.6 / GPT-6 served through OpenAI Compatible nodes instead of clamping it to `xhigh` (#5186)
- **Codex Image**: drive the `image_generation` tool call from `gpt-6-sol` instead of the legacy `gpt-5.6-terra` host, and add `cx/gpt-6-sol-image`; drop the `gpt-5.6-{sol,terra,luna}-image` aliases they supersede
- **Capabilities**: match `*gpt-6*image*` before the generic `gpt-6` family pattern so `gpt-6-sol-image` resolves as an image model instead of inheriting the chat caps (vision/reasoning/1.05M window) and losing `imageOutput`

# v0.5.109 (2026-10-23)

## Features
- **Combos**: add Smart Router (System One) evaluation with adaptive session stickiness (Smart Switch, Strict Lock, Per-Turn) to retain prompt cache; introduce SmartPolicyModal and System One router picker in dashboard (#4975)
- **Combos**: add search box for combo list with case-insensitive filtering by name and model IDs, filtered count, clear action, and selective bulk actions (#9b4ea9e)
- **Image & MITM**: support reference image inputs (base64 and data URIs) for Gemini and Antigravity image generation; ensure MITM directory is auto-created on startup (#4981)
- **Web Providers**: add web provider executors (`deepseek-web`, `gemini-web`, `muse-web`, `chatgpt-web`, `uc-web`, `veoaifree-web`), shared browser pool (`browserPool`), TLS impersonation via `wreq-js` for `grok-web`, lazy runtime installer for Playwright/wreq-js, and browser session cookie capture (#38a0c44)
- **Providers**: add SenseNova provider support (`sensenova-6.8-flash-lite`, U1.5 image models) with image configuration options and connection validation (#5079)
- **Ollama**: support System One decision models (`clef`, `clef-flash`) with host path normalization (#4731)
- **RTK**: support user-authored custom system prompt injected across OpenAI, Responses, Claude, Gemini, and Kiro request shapes (#8a84204)
- **STT**: add Codex OAuth transcription provider (`cx/transcribe`), reusing existing Codex OAuth chat connections with 24 kHz PCM16 WAV conversion and bounded private temp files (#5074)

## Fixes
- **CodeBuddy**: send the plugin's request/conversation id headers (`X-Request-ID`, `X-Conversation-ID`, `X-Conversation-Request-ID`, `X-Conversation-Message-ID`) on CN and intl chat requests — without them the gateway's channel check rejects every call with `400 / 11128 "request illegal"`
- **CodeBuddy**: align the `#5024` backoff tests with the current request-scoped contract — `checkFallbackError` reports `requestScoped: true` for unclassified 4xx, and a combo now advances past a malformed CodeBuddy body instead of stopping on the first member
- **Combos**: advance past request-scoped 4xx rejections (validation, unsupported parameter, context overflow) instead of terminating combo (#5057)
- **Combos**: fall through to next member when streaming response returns HTTP 200 but produces zero content frames (#ca7b540)
- **Combos**: try next model when provider returns HTTP 400 for insufficient credits or balance too low (#4713)
- **Antigravity**: dynamically resolve unadorned models to tiered variants from client `reasoning_effort` (#82aeb90)
- **Antigravity**: update User-Agent to `hub/2.24.0` resolving HTTP 404 on Gemini 4 Argon; add `gemini-4-argon-medium` and `gemini-4-argon-low` tiers, including them in quota tracking (#4816)
- **OpenCode**: send `reasoning_effort` instead of `thinking` object for `glm-5.3-flash-free` to prevent upstream 400 rejection (#32c5f30)
- **OpenCode Free**: honor `low|high|max` reasoning efforts for `oc/deepseek-v4.1-flash-free` instead of collapsing `low` to `high` (#313559f)
- **OpenCode Free**: full reasoning support for `oc/mimo-v2.6-flash-free` across plain OpenAI `reasoning_effort` enum and SSE aggregation / translators (#b833128)
- **Transports**: allow transports to declare thinking format; nest `reasoning:{effort,summary}` for OpenCode Go and Muse on `/responses` routes (#3014)
- **Streaming**: synthesize missing `id` on streamed tool-call fragments so strict OpenAI clients do not abort (#4992)
- **Streaming**: restore original caller tool names on OpenAI passthrough path when renamed by OpenCode fingerprinting (#4986, #4994)
- **DB**: strip NUL bytes from bound strings across all SQLite drivers to prevent write errors or truncation on raw binary values (#5055, #4917)
- **Usage**: support `/api/balance` for Ollama Cloud quota tracking (session 5h, weekly 7d resets, allowance/credits) (#5026)
- **CommandCode**: resolve short plan IDs (`go`, `individual-go-v1`) with 10-credit cap, colored percentages, and dedicated `/alpha/whoami` connection probe (#4a76b8d)
- **CodeBuddy**: back off and advance combo on international connection errors (HTTP 400 "request illegal" / "conversation id missing") (#5024)
- **Codex**: skip ChatGPT Free accounts for image generation and use Go-compatible `gpt-5.6-terra` main model (#b08f12d)
- **Qoder**: treat 10605 queue capacity signals as transient rather than billing blocks; add static model config for Sonus/Cantus; restore `PROVIDER_CAPABILITIES` table (#2720cd2)
- **Capabilities**: advertise 500k context window for Grok 4.7 matching upstream limit (#b065531)
- **GitHub**: refresh Copilot fallback model catalog with current models and set default fallback to `gpt-5-mini` (#dbdbb64)
- **OpenAI**: strip and rename `max_tokens` to `max_completion_tokens` to prevent 400 rejections on modern models (#7c42d8f)
- **Kiro**: normalize Anthropic model IDs and snapshot dates to Kiro-accepted upstream aliases; fix MiniMax casing to `minimax-m2.5` (#3ce2b82)
- **Headroom**: compress native Gemini, Antigravity, and Responses tool output text (#4070)
- **Headroom**: support native CommandCode requests stored under `params.messages` (#4552)
- **Security**: bump `undici` to 7.30.1 and bind Headroom port to `127.0.0.1` in docker-compose.yml (#08ef047)
- **Docker**: pin `node:22.23.4-alpine` and `.nvmrc` to address October 2026 security CVEs (CVE-2026-111497) (#32a064e)
- **Dependencies**: upgrade Monaco editor to 0.57.0 (DOMPurify 3.4.15) and pin CDN loader copy (#5883110)
- **Dashboard**: clarify API Key Created modal guidance that keys can be viewed or copied later from the list (#a3ca2f9)
- **Media Providers**: keep connection card for OAuth providers with API-key media lanes (#00dd3df)
- **Search**: reset regex state between model matches in search filters (#5853a88)
- **Pi Settings**: declare `existingProvider` before use in POST handler to prevent ReferenceError 500 (#342ecb0)
- **Tests**: triage master test suite (GLM-5.2 effort, gpt-6.1-sol codex capabilities, image SSRF mocks, refresh known-fails) (#b6a9ca4)

# Unreleased

## Fixes
- **Nous**: drop retired session-key minting endpoint (`/api/oauth/agent-key`) from token refresh and OAuth exchange; mirror current Hermes Agent (`hermes-cli`) by using the refreshed access token directly as the invoke credential with `inference:invoke` scope
- **CodeBuddy**: resolve 11128 channel verification errors on `codebuddy-cn` and `codebuddy-intl` by providing CodeBuddy CLI / Stainless SDK headers and sanitizing external client identity markers

# v0.5.104 (2026-10-15)

## Features
- **Gemini**: add Gemini 4 Argon (`gemini`/`vertex`, plus a `high` tier on Antigravity) — non-dismissible gemini-level thinking, 1M context, Vertex defaults to `global` location
- **Usage**: Cursor IDE quota via DashboardService (spend + request buckets) (#4689)
- **Cursor**: resolve Auto (Server Picks) to the account's default agent model (#4692)
- **Quota**: anchored auto-ping schedule at fixed local times with timezone/DST support and schedule modal (#4848); unify mode selection into a 3-way toggle, default timezone to local, bring schedule config to the quota page
- **Providers**: add Nous Research OAuth + free-tier provider
- **UI**: model picker regex/negation search, Select/Deselect All, provider filtering, and per-provider wildcards

## Fixes
- **Streaming**: fill a missing `id` on streamed tool-call fragments so strict OpenAI-compatible clients stop aborting the turn with "Expected 'id' to be a string" (#4992)
- **OpenCode**: restore the caller's tool name on the openai→openai passthrough path, so a fingerprint-renamed tool (`read` → `read_client`) no longer reaches the client as a tool it never declared (#4986, #4994)
- **Nous**: add missing attribution tags to API-key requests through compatible Chat Completions connections, preserving caller tags and identities (#4745)
- **Cursor**: recover long sessions from empty AgentService turns (#4690); hold strictProxy on the AgentService h2 path (#4696)
- **OpenCode**: encode inverted timestamp in translated session IDs so non-OpenCode clients pass Zen free-tier checks (#4780); inject `reasoning_content` placeholder for Zen multi-turn chats (#4805); move free tier to `/inference/v1` with the v2 client fingerprint (#4842)
- **OpenCode Zen**: use attested free-tier identity for `-free` models on keyed lane (#4784)
- **OpenCode Go**: route `claude-haiku-5-5` to `/messages` with adaptive thinking (#4727); drop `response_format` for the deepseek family (relay rejects with a bare 400)
- **Capabilities**: add missing OpenCode Free reasoning entries (space-bunny & co) so `reasoning_effort` stops being silently stripped; advertise PDF input for current Claude models (#4761)
- **Combos**: fallback when a model returns HTTP 200 with zero usable content (#4750)
- **Qoder**: surface add-on (free-credit promo) quota in the quota tracker (#4758)
- **Translator**: return Claude messages for forced SSE JSON responses (#4789)
- **Vertex**: honor API-key project/location for Gemini 4 Argon (#4821)
- **GitHub**: route Copilot embeddings to `api.githubcopilot.com` (#4793)
- **Codex**: drop retired gpt-5.5 from registry, image, and auto-ping; CLI preset default to `gpt-6.1-sol`
- **Gemini**: drop sampling params and order functionResponse-last for Gemini 4 (#4802)
- **Models**: expose no-auth free providers in `/v1/models`; prune custom models on node deletion
- **Usage**: token fallback for `input_tokens` rows in 24h/today stats; stable key masking
- **Dashboard**: unclip proxy dropdown and tooltips via body portal

# v0.5.99 (2026-10-08)

## Features
- **Antigravity**: refresh model catalog with Gemini 3.8 Flash (High/Medium/Low), Gemini 3.6 Flash, and Gemini 3.1 Pro High; remove deprecated 3.5/3-flash models; update MITM default to `gemini-3.8-flash-medium`
- **Antigravity**: add Claude Sonnet 5.5 and Opus 5.5 support with reasoning effort variants, pricing, and family quota routing
- **Bedrock**: add Amazon Bedrock (`bedrock` and `bedrock-xai`) provider with static keys, AWS SSO profiles, native SigV4 signer, and shared EventStream decoder (#4157)
- **Hermes**: per-profile configuration across API, Dashboard card, and CLI menu with bulk apply, scoped reset, and auxiliary roles (#4660)
- **Hermes**: audio transcription via 9router — an "Audio STT" toggle in the card points the profile's `stt.openai.base_url` at `/v1/audio/transcriptions` with an STT-kind model picker (#4763)
- **API Keys**: per-API-key access control — restrict keys to allowed combos and models via interactive modal
- **ElevenLabs**: add Scribe speech-to-text support (#4537)
- **Proxy Pools**: add Netlify serverless relay proxy pool with digest-deploy API and dashboard management modal
- **Providers**: add MiniMax Code (`mcode`) credits provider
- **System One**: support Cloudflare AI `clef-flash` endpoint
- **Codebuddy CN**: sync catalog with 2026-09-30 server config
- **Dashboard**: open 9Remote sidebar item directly to website

## Fixes
- Avoid Headroom compression warnings caused by large unchanged tool schemas (#4809).
- **Dashboard**: fix mobile layouts for API Keys card (alignment, code wrap), header breadcrumbs (overflow collision), model chips (full width, break-all), and Claude CLI settings
- **Gemini**: do not treat properties map as schema node when tool parameter is named `properties` (#4620); rename `$ref` keys in `functionResponse` payloads
- **Translator**: uniquify duplicate `tool_call_ids` for Gemini (#4532)
- **Capabilities**: mark GLM-5.3 as unable to disable thinking (#4656); correct GLM-5.2/5.3 context window to 1M (#4544)
- **Combos**: show compatible node models in picker without an active connection (#4659)
- **CLI**: take `connect` models from server; add `show`, `--save`, Pi and Oh My Pi; store full model IDs in TUI combos
- **Kimi**: route Responses clients to Kimi Code `/responses` endpoint
- **Cursor**: forward reasoning effort to AgentService Run; reject empty turns without successful stop
- **Codex**: preserve explicit tool strict flags; track exact image token usage
- **Ollama**: report `prompt_eval_cached_count` as cached tokens in usage tracking
- **Muse**: route Responses-only models to declared transport and nest reasoning effort
- **TTS**: accept server model and voice in self-hosted example

# v0.5.95 (2026-10-01)

## Features
- **Hermes**: sync the auxiliary role picker with Hermes 0.21.5 (`hermes_cli/config_defaults.py`) — add TTS Audio Tags, Triage Specifier, Kanban Decomposer, Profile Describer, Review and Goal Judge; drop Web Extract, which stopped calling an LLM
- **CLI**: Hermes profile selection in the settings menu — per-profile status header, Quick Setup and Reset scoped to the picked profile, plus "Apply to All Profiles"
- **Dashboard**: per-profile Hermes config — profile selector with status dots and run command, Apply/Reset scoped to the selected profile, per-profile Manual Config paths, and an "Apply to All Profiles" action
- **Hermes**: profile-aware settings API — target a profile with `?profile=`/body, list them via `GET /api/cli-tools/hermes-profiles`, and apply endpoint + API key to every profile in one call (`applyToAll`)
- **Providers**: add Meta Muse provider with OAuth login and model catalog; add v1m System One provider
- **GLM**: add Z.ai OAuth login to GLM Coding (dual-auth)
- **Codex**: add GPT-6.1 Sol; expose 1M context variants for GPT-6 and GPT-5.6; add gpt-daybreak/reserve models and route bare `gpt-5.x`/`gpt-6.x` slugs to codex
- **Claude**: add Claude Sonnet 5.5 (plus `claude-opus-5.5` models in the Kiro registry)
- **CLI**: add `connect` command for remote 9Router servers
- **Providers**: per-provider custom header overrides from the registry
- **Agnes**: seed the 2.5/3.0 model ids in the registry
- **Usage**: sync `?provider=` URL param with provider filter for bookmarkable deep links (#4395)
- **Dashboard**: drop NEW badges in sidebar, mark 9Remote as HOT

## Fixes
- **Hermes**: stop breaking the config write when an earlier save left the `model: ""` sentinel behind (duplicate-key handling in `config.yaml`)
- **Claude**: preserve intentional prefill from non-messages[] source formats; keep a trailing user turn so cleanup never yields assistant prefill
- **Claude**: cache a tool loop's final tool results with the 4th breakpoint
- **Claude**: resolve Sonnet 5.x to adaptive thinking so no forged thinking placeholders are sent; inject unsigned thinking placeholders for opencode-go DeepSeek `/messages` (#4436)
- **Thinking**: add `xhigh` to claude-adaptive thinking levels
- **Claude**: keep a user turn whose only block is `container_upload`
- **Capabilities**: publish real GPT-6/GPT-5.4+ context windows and combo token limits
- **Responses**: wait for real usage before emitting `response.completed`, bounded by a 3s watchdog
- **Codex**: stop refresh-token reuse that logs accounts out on auto-ping; preserve hosted web search on GPT-6 Sol/Luna; remove ghost models
- **Grok CLI**: send Grok CLI 1.0.44 so proxy stops returning HTTP 426
- **Proxy**: auto-fallback to insecure TLS on self-signed cert errors; hold strictProxy when no proxy resolves
- **Translator**: strip `errorMessage` and other non-standard schema keywords from Gemini tool schemas; dedupe same-name tools for DeepSeek models (#3333)
- **Codebuddy**: parse the 6004 rate limit error and extract `resetsAtMs`; forward `recurring` for codebuddy-intl quota packs (#4422)
- **CLI Tools**: replace `sk_9router` placeholder with first active dashboard API key
- **Dashboard**: exclude hidden providers from usage stats provider list
- **Capabilities**: add deepseek-v4-1-flash vision alias; add zed to live catalog providers
