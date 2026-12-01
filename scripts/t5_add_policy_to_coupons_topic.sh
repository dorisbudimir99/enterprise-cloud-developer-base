#!/bin/bash

set -e

TOPIC_ARN=$(awslocal sns create-topic \
  --name "coupons" \
  --query "TopicArn" \
  --output text)
POLICY=$(tr -d '\r\n' < scripts/coupons_sns_email_only_policy.json)

awslocal sns set-topic-attributes \
  --topic-arn "${TOPIC_ARN}" \
  --attribute-name "Policy" \
  --attribute-value "${POLICY}"

echo "email-only subscription policy added to coupons SNS topic"
