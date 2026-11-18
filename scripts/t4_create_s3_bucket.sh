#!/bin/bash

set -e

BUCKET_NAME="coupons"

if awslocal s3api head-bucket --bucket "${BUCKET_NAME}" >/dev/null 2>&1; then
  echo "${BUCKET_NAME} bucket already exists"
else
  echo "Creating private ${BUCKET_NAME} bucket"
  awslocal s3api create-bucket \
    --bucket "${BUCKET_NAME}" \
    --acl private
fi

awslocal s3api put-bucket-acl \
  --bucket "${BUCKET_NAME}" \
  --acl private

awslocal s3api put-public-access-block \
  --bucket "${BUCKET_NAME}" \
  --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true

awslocal iam put-role-policy \
  --role-name "coupons_production_role" \
  --policy-name "CouponsS3AccessPolicy" \
  --policy-document file://scripts/coupons_s3_lambda_policy.json

echo "${BUCKET_NAME} bucket created with a private ACL"
