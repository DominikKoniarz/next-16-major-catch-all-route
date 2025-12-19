import { cacheLife } from "next/cache";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CategoryCachedDiv from "./CategoryCachedDiv";
import { getRandomStuff } from "@/src/lib/get-random-stuff";

type PageContentType = "category" | "blog" | "contact" | "terms";

const getPageContentType = async (): Promise<{
	[key: string]: PageContentType;
}> => {
	"use cache: remote";

	cacheLife({
		expire: 60 * 5,
	});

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
					"/terms/of-service": "terms",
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

	await artificialDelay(pageValue);

	return (
		<CategoryDiv pageValue={pageValue}>
			<CategoryCachedDiv />
		</CategoryDiv>
	);
}

async function artificialDelay(pageValue: string | undefined) {
	"use cache";

	await new Promise((resolve) => setTimeout(resolve, pageValue ? 300 : 500));
}

async function CategoryDiv({
	pageValue,
	children,
}: {
	pageValue: string | undefined;
	children: React.ReactNode;
}) {
	"use cache";

	cacheLife("weeks");

	console.log("CategoryDiv rendered", pageValue);

	return (
		<div>
			Category Page {pageValue ?? "No page selected"}
			<br />
			{children}
		</div>
	);
}

async function ContactPage() {
	"use cache";

	cacheLife("hours");

	// simulate a slow API call
	await new Promise((resolve) => setTimeout(resolve, 350));

	return <div>Contact Page</div>;
}

async function CatchAllHeader() {
	"use cache";

	cacheLife({ revalidate: 60 * 60 * 24 });

	console.log("CatchAllHeader rendered");

	return (
		<div className="flex flex-row gap-2 [&>a]:text-lg [&>a]:font-bold">
			<Link href="/blog" prefetch={false}>
				Blog
			</Link>
			<Link href="/category" prefetch={false}>
				Category
			</Link>
			<Link
				href={`/category?page=${getRandomStuff().timestamp}`}
				prefetch={false}
			>
				Category with page
			</Link>
			<Link href="/contact" prefetch={false}>
				Contact
			</Link>
			<Link href={`/${getRandomStuff().number}`} prefetch={false}>
				Not Found
			</Link>
		</div>
	);
}

async function TermsPage() {
	"use cache";

	cacheLife({
		revalidate: 60 * 60 * 24 * 30, // 1 month
	});

	await artificialDelay(undefined);

	return <div>Terms Page</div>;
}

export const generateStaticParams = async () => {
	return [
		// { slug: ["blog"] },
		{ slug: ["contact"] },
		// { slug: ["category"] },
		{ slug: ["terms", "of-service"] },
	];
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
				) : pageContentType === "terms" ? (
					<TermsPage />
				) : (
					<Suspense fallback={<div>Loading...</div>}>
						<CategoryPage searchParams={searchParams} />
					</Suspense>
				)}
			</div>
		</div>
	);
}
