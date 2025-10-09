# S3 Configuration Guide for Audora SaaS

This guide helps you configure S3 bucket for storing and serving podcast cover art images.

## Issue Identified
Images are not loading from S3 URL like:
```
https://audorastorage.s3.ap-southeast-3.amazonaws.com/users/525fd35e-1de0-4.../images/...-1400px.png
```

## Solution Steps

### 1. Bucket Policy

Go to your S3 bucket → Permissions → Bucket policy and add:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::audorastorage/users/*/images/*"
        }
    ]
}
```

**Important:** Replace `audorastorage` with your actual bucket name.

### 2. CORS Configuration

Go to your S3 bucket → Permissions → CORS configuration and add:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<CORSConfiguration xmlns="http://s3.amazonaws.com/doc/2006-03-01/">
<CORSRule>
    <AllowedOrigin>*</AllowedOrigin>
    <AllowedMethod>GET</AllowedMethod>
    <AllowedHeader>*</AllowedHeader>
    <MaxAgeSeconds>3000</MaxAgeSeconds>
</CORSRule>
</CORSConfiguration>
```

### 3. Block Public Access Settings

Go to your S3 bucket → Permissions → Block public access and **uncheck** these options:

- ✅ **Block public access to buckets and objects granted through new access control lists (ACLs)** = **Off**
- ✅ **Block public access to buckets and objects granted through any access control lists (ACLs)** = **Off**
- ✅ **Block public access to buckets and objects granted through new public bucket or access point policies** = **Off**
- ✅ **Block public and cross-account access to buckets and objects through any public bucket or access point policies** = **Off**

⚠️ **Warning:** Only disable these for the specific bucket storing images, not for all buckets.

### 4. IAM Permissions

Ensure your IAM user has these permissions:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:PutObject",
                "s3:GetObject",
                "s3:DeleteObject"
            ],
            "Resource": "arn:aws:s3:::audorastorage/users/*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:ListBucket"
            ],
            "Resource": "arn:aws:s3:::audorastorage"
        }
    ]
}
```

## Testing

### Method 1: Browser Test
1. Generate a cover art in the app
2. Copy the URL from the debug info (hover over image in development mode)
3. Paste URL in a new browser tab
4. If you see the image → Configuration is correct
5. If you see XML error → Configuration needs fixing

### Method 2: Built-in Test Tool
In development mode, use the S3 Test Tool at the bottom of the Properties Panel:
1. Generate some cover art
2. Scroll down to "S3 Image Access Test Tool"
3. Click "Test" next to any URL
4. Check the result and follow the checklist

## Alternative: Presigned URLs

If public access doesn't work, the app has a presigned URL fallback:

1. The app automatically tries public URLs first
2. If they fail, it falls back to presigned URLs
3. Presigned URLs work without public access but expire after 1 hour

## Troubleshooting

### Common Issues

1. **403 Forbidden Error**
   - Check bucket policy allows public read
   - Verify Block Public Access is disabled

2. **CORS Error in Browser Console**
   - Add CORS configuration to the bucket
   - Ensure AllowedOrigin includes your domain

3. **Image Loads Slowly**
   - Consider CloudFront CDN for better performance
   - Check bucket region is closest to users

4. **404 Not Found**
   - Verify the object exists in S3
   - Check the URL path is correct
   - Ensure bucket name is spelled correctly

### Debug Commands

In browser console, you can test:
```javascript
// Test if image loads
fetch('https://your-bucket.s3.region.amazonaws.com/path/to/image.png', {method: 'HEAD'})
  .then(r => console.log('Status:', r.status))
  .catch(e => console.error('Error:', e))
```

## Security Notes

- Only grant public access to `users/*/images/*` path, not entire bucket
- Consider using CloudFront with signed URLs for production
- Regularly review bucket access policies
- Monitor S3 access logs for unusual activity

## Production Recommendations

1. **Use CloudFront CDN** for better performance and security
2. **Implement signed URLs** instead of public access
3. **Add WAF rules** to protect against abuse
4. **Set up monitoring** for S3 access patterns
5. **Consider S3 lifecycle policies** for old images

---

*This configuration is specifically designed for Audora SaaS podcast cover art storage.*