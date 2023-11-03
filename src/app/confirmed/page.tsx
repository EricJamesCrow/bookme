import { type NextPage } from "next";

const Confirmed: NextPage = () => {
    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">
            <section className="flex flex-col justify-between w-full sm:max-w-[680px] lg:max-w-[1040px] min-h-[693px] sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md transition-all duration-200 ease-in-out">
                <header className="mt-12 mx-auto text-center flex flex-col gap-6">
                    <h2 className="text-gray-calendar-500 font-bold">Confirmed</h2>
                    <h3 className="text-gray-calendar-400 max-w-[273px]">Welcome to my scheduling page. Please follow the instructions to add an event to my calendar.</h3>
                </header>
            </section>
        </main>
    )
}

export default Confirmed;