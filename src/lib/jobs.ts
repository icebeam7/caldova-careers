/**
 * Pure, side-effect-free helpers for working with job postings.
 *
 * These operate on plain `Job[]` arrays (already loaded from the content
 * collection by the calling page) so they can be unit tested without the Astro
 * content runtime or a database.
 */
import type { Job, JobFilters } from '../types/job';

/** Return jobs sorted by posted date, newest first (does not mutate input). */
export function sortByNewest(jobs: Job[]): Job[] {
    return [...jobs].sort(
        (a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime(),
    );
}

/**
 * Format an ISO-8601 date as a human-readable posted date,
 * e.g. "January 5, 2027". Falls back to the raw value if unparseable.
 */
export function formatPostedDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    });
}

/** Value used by a filter to mean "no restriction". */
export const ALL_FILTER_VALUE = '';

/**
 * Derive a country/region from a free-text location, e.g.
 * "Chicago, IL, USA" -> "USA" and "Remote (US & Canada)" -> "Remote".
 */
export function getLocationRegion(location: string): string {
    const trimmed = location.trim();
    if (/^remote\b/i.test(trimmed)) {
        return 'Remote';
    }
    const segments = trimmed.split(',');
    return segments[segments.length - 1].trim();
}

/** Unique, alphabetically sorted department names. */
export function getDepartments(jobs: Pick<Job, 'department'>[]): string[] {
    return [...new Set(jobs.map((job) => job.department))].sort((a, b) => a.localeCompare(b));
}

/** Unique, alphabetically sorted country/region values. */
export function getLocationRegions(jobs: Pick<Job, 'location'>[]): string[] {
    return [...new Set(jobs.map((job) => getLocationRegion(job.location)))].sort((a, b) =>
        a.localeCompare(b),
    );
}

/**
 * Filter jobs by department and/or location region. A job is kept when it
 * matches either selected filter (OR); an empty filter value is ignored, and
 * with no filters selected every job is returned. Does not mutate the input.
 */
export function filterJobs<T extends Pick<Job, 'department' | 'location'>>(
    jobs: T[],
    filters: JobFilters,
): T[] {
    const { department, location } = filters;
    if (department === ALL_FILTER_VALUE && location === ALL_FILTER_VALUE) {
        return [...jobs];
    }
    return jobs.filter(
        (job) =>
            (department !== ALL_FILTER_VALUE && job.department === department) ||
            (location !== ALL_FILTER_VALUE && getLocationRegion(job.location) === location),
    );
}
