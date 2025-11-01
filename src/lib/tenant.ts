import { cache } from 'react';
import { headers } from 'next/headers';
import { db } from '@/db';
import { tenants } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const getTenantId = cache(async () => {
  const host = headers().get('host');
  if (!host) {
    throw new Error('Host header not found');
  }

  const tenantName = host.split('.')[0]; // Assuming tenant is the subdomain

  const tenant = await db.query.tenants.findFirst({
    where: eq(tenants.hostname, tenantName),
  });

  if (!tenant) {
    throw new Error(`Tenant not found for hostname: ${tenantName}`);
  }

  return tenant.id;
});