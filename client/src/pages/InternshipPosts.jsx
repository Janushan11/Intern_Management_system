import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Wallet, Loader2 } from 'lucide-react';
import { getInternships } from '../services/api';
import { notifyInfo } from '../utils/toast';
import { FALLBACK_IMAGE, FALLBACK_POSTS } from '../utils/internshipCatalog';

const resolveInternshipImage = (post) =>
    post.image || post.thumbnail || post.logo || post.companyLogo || FALLBACK_IMAGE;

const resolveInternshipId = (post, index) => post._id || post.id || `fallback-${index}`;

const resolveStipend = (post) =>
    post.stipend || post.salary || post.salaryRange || post.compensation || 'Stipend not specified';

const resolveCompany = (post) => post.companyName || post.company || post.organization || 'Company not specified';

const resolveShortDescription = (post) =>
    post.shortDescription || post.description || 'Explore this internship opportunity and review the full requirements in the detailed view.';

export default function InternshipPosts() {
    const [posts, setPosts] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState('All Types');
    const [selectedCategory, setSelectedCategory] = useState('All Fields');
    const [selectedLocation, setSelectedLocation] = useState('All Locations');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPosts = async () => {
            setLoading(true);
            try {
                const { data } = await getInternships();
                if (Array.isArray(data) && data.length > 0) {
                    setPosts(data);
                } else {
                    setPosts(FALLBACK_POSTS);
                }
            } catch (error) {
                setPosts(FALLBACK_POSTS);
                notifyInfo('Showing available sample internship cards while the live listing service is unavailable.', 'Using fallback listings');
            } finally {
                setLoading(false);
            }
        };

        fetchPosts();
    }, []);

    const typeOptions = useMemo(() => ['All Types', ...new Set(posts.map((post) => post.type).filter(Boolean))], [posts]);
    const categoryOptions = useMemo(
        () => ['All Fields', ...new Set(posts.map((post) => post.category || post.sector).filter(Boolean))],
        [posts]
    );
    const locationOptions = useMemo(() => ['All Locations', ...new Set(posts.map((post) => post.location).filter(Boolean))], [posts]);

    const filteredPosts = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return posts.filter((post) => {
            const title = String(post.title || '').toLowerCase();
            const company = String(resolveCompany(post)).toLowerCase();
            const location = String(post.location || '').toLowerCase();
            const category = String(post.category || post.sector || '').toLowerCase();

            const matchesQuery = !query || title.includes(query) || company.includes(query) || location.includes(query) || category.includes(query);
            const matchesType = selectedType === 'All Types' || post.type === selectedType;
            const matchesCategory = selectedCategory === 'All Fields' || (post.category || post.sector) === selectedCategory;
            const matchesLocation = selectedLocation === 'All Locations' || post.location === selectedLocation;

            return matchesQuery && matchesType && matchesCategory && matchesLocation;
        });
    }, [posts, searchQuery, selectedType, selectedCategory, selectedLocation]);

    const clearFilters = () => {
        setSearchQuery('');
        setSelectedType('All Types');
        setSelectedCategory('All Fields');
        setSelectedLocation('All Locations');
    };

    return (
        <div className="w-full animate-in fade-in duration-700">
            <section className="relative overflow-hidden rounded-[2.75rem] border border-slate-200 bg-[linear-gradient(135deg,#0f172a_0%,#12324a_52%,#14b8a6_100%)] px-8 py-10 text-white shadow-[0_24px_80px_rgba(15,23,42,0.14)] sm:px-10 lg:px-14">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_24%,rgba(56,189,248,0.18),transparent_24%),radial-gradient(circle_at_84%_22%,rgba(45,212,191,0.18),transparent_20%),radial-gradient(circle_at_72%_80%,rgba(255,255,255,0.08),transparent_18%)]" />
                <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-3xl">
                        <p className="text-xs font-black uppercase tracking-[0.32em] text-teal-200">Internship Browser</p>
                        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Find internship opportunities in a cleaner browsing experience.</h1>
                        <p className="mt-5 max-w-2xl text-sm font-medium leading-7 text-slate-200">
                            Browse open roles by company, stipend, and location. Every listing is presented as its own card so interns can scan opportunities quickly without admin-style tables or analytics clutter.
                        </p>
                    </div>

                    <div className="w-full max-w-xl">
                        <div className="relative rounded-[1.75rem] border border-white/10 bg-white/10 p-2 backdrop-blur-md shadow-[0_20px_45px_rgba(0,0,0,0.15)]">
                            <span className="material-symbols-outlined absolute left-6 top-1/2 -translate-y-1/2 text-[20px] text-slate-200">search</span>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by title, company, or location..."
                                className="w-full rounded-[1.25rem] border-none bg-transparent py-4 pl-14 pr-5 text-sm font-semibold text-white placeholder:text-slate-200/70 outline-none"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="mt-8 rounded-[2.25rem] border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.07)] sm:p-6">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
                    <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <label className="flex flex-col gap-2">
                            <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Search</span>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Title, company, field, location..."
                                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                            />
                        </label>

                        <label className="flex flex-col gap-2">
                            <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Field</span>
                            <select
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                            >
                                {categoryOptions.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="flex flex-col gap-2">
                            <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Work Mode</span>
                            <select
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value)}
                                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                            >
                                {typeOptions.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="flex flex-col gap-2">
                            <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Location</span>
                            <select
                                value={selectedLocation}
                                onChange={(e) => setSelectedLocation(e.target.value)}
                                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                            >
                                {locationOptions.map((option) => (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <button
                        type="button"
                        onClick={clearFilters}
                        className="inline-flex h-[50px] items-center justify-center rounded-2xl bg-[#0F172A] px-6 text-sm font-black uppercase tracking-[0.16em] text-white transition hover:bg-[#14B8A6] hover:text-slate-900"
                    >
                        Clear Filters
                    </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                    <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-slate-600">
                        {filteredPosts.length} opportunities
                    </span>
                    <span className="rounded-full bg-teal-50 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-teal-700">
                        Includes tech, business, and hospitality
                    </span>
                </div>
            </section>

            <section className="mt-8">
                {loading ? (
                    <div className="flex min-h-[320px] items-center justify-center rounded-[2.5rem] border border-slate-200 bg-white shadow-sm">
                        <Loader2 className="h-10 w-10 animate-spin text-[#14B8A6]" />
                    </div>
                ) : filteredPosts.length === 0 ? (
                    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[2.5rem] border border-slate-200 bg-white px-8 text-center shadow-sm">
                        <div className="flex h-20 w-20 items-center justify-center rounded-[2rem] bg-slate-100 text-slate-400">
                            <span className="material-symbols-outlined text-[34px]">work</span>
                        </div>
                        <h2 className="mt-6 text-2xl font-black tracking-tight text-slate-900">No internships match your search.</h2>
                        <p className="mt-3 max-w-md text-sm font-medium leading-6 text-slate-500">
                            Try a different keyword or clear the search to browse the full set of available internship cards.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {filteredPosts.map((post, index) => {
                            const internshipId = resolveInternshipId(post, index);
                            const companyName = resolveCompany(post);
                            const stipend = resolveStipend(post);
                            const image = resolveInternshipImage(post);
                            const shortDescription = resolveShortDescription(post);

                            return (
                                <article
                                    key={internshipId}
                                    className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-[0_24px_55px_rgba(15,23,42,0.14)]"
                                >
                                    <div className="relative h-44 overflow-hidden bg-slate-100">
                                        <img
                                            src={image}
                                            alt={post.title || 'Internship'}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            onError={(e) => {
                                                e.currentTarget.src = FALLBACK_IMAGE;
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/10 to-transparent" />
                                        {post.type && (
                                            <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-white backdrop-blur-md">
                                                {post.type}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-1 flex-col p-6">
                                        <div>
                                            <h2 className="text-xl font-black leading-tight tracking-tight text-slate-900">
                                                {post.title || 'Untitled Internship'}
                                            </h2>
                                            <p className="mt-2 text-sm font-bold uppercase tracking-[0.12em] text-teal-700">
                                                {companyName}
                                            </p>
                                        </div>

                                        <div className="mt-5 space-y-3 text-sm font-medium text-slate-600">
                                            <div className="flex items-center gap-3">
                                                <Wallet className="h-4 w-4 text-teal-600" />
                                                <span>{stipend}</span>
                                            </div>
                                            {post.location && (
                                                <div className="flex items-center gap-3">
                                                    <MapPin className="h-4 w-4 text-teal-600" />
                                                    <span>{post.location}</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-3">
                                                <Briefcase className="h-4 w-4 text-teal-600" />
                                                <span>{post.category || post.sector || 'Internship Opportunity'}</span>
                                            </div>
                                        </div>

                                        <p className="mt-5 line-clamp-3 text-sm leading-6 text-slate-600">
                                            {shortDescription}
                                        </p>

                                        <div className="mt-6 pt-5">
                                            <Link
                                                to={`/internships/${internshipId}`}
                                                className="inline-flex w-full items-center justify-center rounded-2xl bg-[#0F172A] px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-white transition-all hover:bg-[#14B8A6] hover:text-slate-900"
                                            >
                                                View More Details
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
