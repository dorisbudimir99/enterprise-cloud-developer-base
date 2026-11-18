#!/bin/bash

set -e

awslocal s3api put-bucket-policy \
  --bucket "coupons" \
  --policy file://scripts/coupons_bucket_mfa_delete_policy.json

echo "MFA deletion policy added to coupons bucket"
