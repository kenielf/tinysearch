terraform {
  required_version = ">= 1.9"
  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.30"
    }
  }

  # NOTE: Stored in an R2 Bucket
  backend "s3" {
    key                         = "tinysearch/terraform.tfstate"
    region                      = "auto"
    use_path_style              = true
    skip_credentials_validation = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_metadata_api_check     = true
    skip_s3_checksum            = true
  }
}

# NOTE: Token is set via CLOUDFLARE_API_TOKEN
provider "cloudflare" {}
