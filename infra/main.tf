# NOTE: GitHub passes unset variables as "", so treat empty as unset.
locals {
  domain  = var.domain == "" ? null : var.domain
  zone_id = var.zone_id == "" ? null : var.zone_id
  ttl     = { AUTO = 1 }
}

resource "cloudflare_pages_project" "site" {
  account_id        = var.account_id
  name              = var.project_name
  production_branch = "main"
}

resource "cloudflare_pages_domain" "site" {
  count        = local.domain == null ? 0 : 1
  account_id   = var.account_id
  project_name = cloudflare_pages_project.site.name
  name         = local.domain
}

resource "cloudflare_dns_record" "site" {
  count   = local.domain == null ? 0 : 1
  zone_id = local.zone_id
  name    = local.domain
  type    = "CNAME"
  content = cloudflare_pages_project.site.subdomain
  proxied = true
  ttl     = local.ttl.AUTO

  lifecycle {
    precondition {
      condition     = local.zone_id != null
      error_message = "Set zone_id to the Cloudflare zone that holds domain."
    }
  }
}
