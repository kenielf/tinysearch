# tinysearch

A fast, offline-first `!bang` search redirector that runs in your browser.

![tinysearch in Catppuccin Mocha: typing "!gi cute calico kitties" suggests !gi, Google Images](docs/showcase.png)

`!gh react` searches GitHub, `!w foo` searches Wikipedia, and anything else goes to your default engine. `!!` opens the home page.

## Usage

Set your browser's search engine URL to:

```
https://your-host/?q=%s&d=ddg
```

`d` is your default bang. Click the ⚙ on the home page for more settings, or the ! to find a bang.

## Development

```sh
npm run build
npm run serve
npm test
```

## Deployment

Pushing to `main` deploys to Cloudflare Pages through GitHub Actions. Infrastructure (`infra/`) and
the site (`src/`, `scripts/`, `package.json`) only deploy when their files changed since the last
successful run. To deploy everything, for example after changing a variable or secret, run the
workflow manually.

First, create an R2 bucket for the OpenTofu state and a GitHub environment named `production`
(limited to the `main` branch), then set:

| Secret | Value |
|---|---|
| `CLOUDFLARE_INFRA_TOKEN` | API token with Pages Edit and DNS Edit |
| `CLOUDFLARE_API_TOKEN` | API token with Pages Edit |
| `TF_STATE_ACCESS_KEY_ID` | R2 access key ID |
| `TF_STATE_SECRET_ACCESS_KEY` | R2 secret access key |
| `FARO_API_KEY` | optional, enables opt-in telemetry |

| Variable | Value |
|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID |
| `TF_STATE_BUCKET` | R2 bucket name |
| `DOMAIN`, `ZONE_ID` | optional custom domain and its zone ID |
| `PROJECT_NAME` | optional, defaults to `tinysearch` |

