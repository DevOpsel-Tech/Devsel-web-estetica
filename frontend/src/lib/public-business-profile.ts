import type { BusinessProfile } from './business-profile-types';

export async function getPublicBusinessProfile(businessSlug: string): Promise<BusinessProfile | null> {
  if (!businessSlug) return null;

  try {
    const apiOrigin = process.env.API_ORIGIN || 'http://127.0.0.1:8000';
    const response = await fetch(
      `${apiOrigin}/api/businesses/${encodeURIComponent(businessSlug)}/profile`,
      { cache: 'no-store' },
    );
    if (!response.ok) {
      console.error(`Public business profile API returned ${response.status}.`);
      return null;
    }

    return await response.json() as BusinessProfile;
  } catch (error) {
    console.error('Unable to load public business profile.', error instanceof Error ? error.name : 'Unknown error');
    return null;
  }
}
