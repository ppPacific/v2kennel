import Layout from "@/components/layout";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 font-sans dark:bg-black">
        <Layout>
            <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 py-4">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    {/*Logo*/}
                    <a href="#" className="text-2xl font-bold tracking-tight text-amber-700">
                        🐾 Paws & Haven Kennel
                    </a>

                    {/*Switch Buttons */}
                    <nav className="flex gap-2 bg-gray-100 p-1 rounded-lg">
                        <button
                            onClick="switchTab('dogs')"
                            className="px-4 py-2 text-sm font-medium rounded-md bg-white text-gray-900 shadow-sm transition">
                            Browse Dogs
                        </button>
                        <button
                            onClick="switchTab('events')"
                            className="px-4 py-2 text-sm font-medium rounded-md text-gray-600 hover:text-gray-900 transition">
                            Events & Visits
                        </button>
                    </nav>
                </div>
            </header>
            <main className={"container mx-auto py-8"}>

            </main>
        </Layout>
    </div>
  );
}
