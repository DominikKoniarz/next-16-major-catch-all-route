import Link from "next/link";

export default function MainPage() {
	return (
		<div className="min-h-screen flex flex-col items-center justify-center">
			<h1>Links:</h1>
			<div className="flex flex-row gap-2">
				<Link href="/blog" prefetch={false}>
					Catch all slug page
				</Link>
			</div>
		</div>
	);
}
