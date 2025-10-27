import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type PageContentType = "category" | "blog" | "contact";

const getPageContentType = async (): Promise<{
	[key: string]: PageContentType;
}> => {
	"use cache";

	// const response = await fetch(`http://localhost:3000/api/random/`);

	// const { data } = (await response.json()) as {
	// 	data: {
	// 		[key: string]: PageContentType;
	// 	};
	// };

	const data = await new Promise<{
		data: {
			[key: string]: PageContentType;
		};
	}>((resolve) => {
		setTimeout(() => {
			resolve({
				data: {
					"/blog": "blog",
					"/category": "category",
					"/contact": "contact",
				},
			});
		}, 500);
	});

	return data.data;
};

type Props = {
	params: Promise<{
		slug: string[];
	}>;
	searchParams: Promise<{
		page?: string;
	}>;
};

function BlogPage() {
	return <div>Blog Page</div>;
}

async function CategoryPage({
	searchParams,
}: {
	searchParams: Promise<{ page?: string }>;
}) {
	const pageValue = await searchParams.then((p) => p.page);

	await new Promise((resolve) => setTimeout(resolve, 300));

	return <div>Category Page {pageValue ?? "No page selected"}</div>;
}

async function ContactPage() {
	"use cache";

	cacheLife("hours");

	// simulate a slow API call
	await new Promise((resolve) => setTimeout(resolve, 350));

	return <div>Contact Page</div>;
}

const page = new Date().getTime();

async function CatchAllHeader() {
	"use cache";

	cacheLife({ revalidate: 60 * 60 * 24 });

	console.log("CatchAllHeader rendered");

	return (
		<div className="flex flex-row gap-2 [&>a]:text-lg [&>a]:font-bold">
			<Link href="/blog">Blog</Link>
			<Link href="/category">Category</Link>
			<Link href={`/category?page=${page}`}>Category with page</Link>
			<Link href="/contact">Contact</Link>
			<Link href="/not-found">Not Found</Link>
		</div>
	);
}

export const generateStaticParams = async () => {
	return [{ slug: ["blog"] }, { slug: ["contact"] }];
};

export default async function Home({ searchParams, params }: Props) {
	const { slug } = await params;

	const joinedSlug = `/${slug.join("/")}`;

	const data = await getPageContentType();

	const pageContentType = data[joinedSlug];

	if (!pageContentType) {
		return notFound();
	}

	console.log("dynamic stuff");

	return (
		<div className="flex flex-col min-h-screen items-center justify-center font-sans">
			<CatchAllHeader />
			<div>
				{pageContentType === "blog" ? (
					<BlogPage />
				) : pageContentType === "contact" ? (
					<ContactPage />
				) : (
					<Suspense fallback={<div>Loading...</div>}>
						<CategoryPage searchParams={searchParams} />
					</Suspense>
				)}
			</div>
		</div>
	);
}
