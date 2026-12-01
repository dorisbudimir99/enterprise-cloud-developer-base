# Enterprise Cloud Developer Assessments

This fork contains the completed assessment tasks running against LocalStack.

## Assessment Part 1

Part 1 provisions:

- the `coupons_lambda_role` IAM role with CloudWatch permissions restricted to `/aws/lambda/coupons*` and DynamoDB permissions restricted to the `coupons` table;
- the `coupons_list` Lambda function;
- the `GET /coupons_poc` API Gateway endpoint;
- a Jest unit test and Newman endpoint test.

The Lambda response matches `samples/t1_sample_coupons_list_response.json`. See `Command.txt` for the PowerShell and WSL commands used to bootstrap, provision, and test the project.

## Assessment Part 2

Part 2 provisions:

- the `coupons` DynamoDB table with 25 read capacity units for 50 eventually consistent 1 KB reads per second and 10 write capacity units;
- three sample coupons using `coupon_id` as the partition key;
- `coupons_get_by_id`, which retrieves the coupon identified by `pathParameters.id`;
- `coupons_update`, which updates allowed coupon fields using `pathParameters.id`;
- the `provider_id-campaign_id-index` global secondary index.

The repository includes unit-test JSON, API output, table-description output, and index-query output for Part 2.

## Assessment Part 3

Part 3 secures the API with:

- `coupons_get_token`, which retrieves users from the existing `users` DynamoDB table and verifies their 12-round bcrypt password hashes;
- JWTs signed with the required assessment secret and a 3600-second expiration;
- `POST /token`, which returns HTTP 403 for an invalid username or password;
- `coupons_to_secure`, which validates bearer tokens before allowing access;
- `GET /coupons/to_secure`, which returns HTTP 403 when token validation fails.

The repository includes unit-test reports and live API output for successful authentication, invalid credentials, valid protected access, and invalid-token rejection.

## Assessment Part 4

Part 4 implements file management with:

- a private LocalStack S3 bucket named `coupons`;
- a bucket policy that denies object deletion when multifactor authentication is not present;
- `coupons_import`, which writes each coupon as JSON using `<coupon_id>.json`;
- `POST /coupons/import`, which exposes the direct import function;
- `coupons_import_presigned_url`, which generates a 15-minute upload URL restricted to the requested JSON filename;
- `POST /coupons/import_presigned_url`, which lets a client request the upload URL;
- a successful HTTP PUT of `coupon.json` directly to the S3 bucket.

The repository includes unit-test reports, API responses, S3 object output, uploaded JSON files, private-ACL output, and bucket-policy output for Part 4.

## Assessment Part 5

Part 5 implements asynchronous communication and data processing with:

- a provisioned LocalStack Kinesis stream named `coupons` with five shards;
- `coupons_event_publisher`, which converts the supplied API event to the required stream-message format and partitions it by `coupon_id`;
- `POST /coupons/event_publisher`, which publishes coupon events to Kinesis;
- a LocalStack SNS topic named `coupons`;
- an SNS topic policy that denies subscriptions using protocols other than email;
- `coupons_notification_sender`, which publishes the required email message with the subject `A new coupon is available`;
- `POST /coupons/notification_sender`, which publishes coupon notifications to SNS.

The repository includes unit-test reports, live API responses, five-shard stream configuration, decoded Kinesis records, and SNS topic-policy output for Part 5.
