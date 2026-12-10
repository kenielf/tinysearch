output "url" {
  description = "Where the site is served."
  value       = "https://${local.domain != null ? local.domain : cloudflare_pages_project.site.subdomain}"
}

output "search_url" {
  description = "Paste into your browser's search engine settings."
  value       = "https://${local.domain != null ? local.domain : cloudflare_pages_project.site.subdomain}/?q=%s"
}

output "project_name" {
  description = "Pages project to upload the site to."
  value       = cloudflare_pages_project.site.name
}
