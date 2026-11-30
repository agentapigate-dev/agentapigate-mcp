# Canonical Packs & Representative Endpoints (`300+ Real-Time Web Data APIs`)

All endpoints return a deterministic `{ ok, meta, data }` receipt envelope and support `format="md"` (compact Markdown, `-60%` to `-88%` fewer tokens) or `format="compact"`.

| Pack ID | Domain | Representative Endpoint IDs |
| :--- | :--- | :--- |
| `search` | Web SERP & Markdown Extraction | `search.google.web`, `search.google.news`, `search.google.trends`, `web.extract.markdown` |
| `x` | Real-Time X / Social Graph | `x.tweets.search`, `x.users.profile`, `x.tweets.thread`, `x.tweets.replies` |
| `social` | Video & Creator Communities | `youtube.video.transcript`, `youtube.search.videos`, `reddit.posts.search`, `tiktok.search.videos`, `xiaohongshu.notes.search`, `douyin.videos.search` |
| `b2b` | Company, KYB & ATS Jobs | `linkedin.company.profile`, `linkedin.person.profile`, `jobs.ats.search`, `b2b.gleif.lei`, `gov.usaspending.awards` |
| `commerce` | E-Commerce & Ad Libraries | `amazon.products.search`, `amazon.product.details`, `walmart.products.search`, `ads.meta.search` |
| `finance` | Filings & Market Intelligence | `sec.edgar.filings`, `sec.edgar.company_facts`, `finance.market.quote`, `polymarket.markets.search` |
| `local` | Maps, Hospitality & App Stores | `maps.google.places`, `travel.booking.hotels`, `travel.airbnb.search`, `appstore.googleplay.app` |
| `intel` | Developer, Academic & Network Intel | `github.repos.trending`, `research.openalex.works`, `research.arxiv.search`, `intel.domain.rdap` |

Browse the complete live catalog and real-time latency percentiles at `https://agentapigate.ai/apis`.
