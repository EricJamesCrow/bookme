import { useState } from "react";

// shadcn
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { InputWithLabel } from "@/components/ui/input-with-label";

// tag input
import { TagInput } from 'evergreen-ui'

const EventDetails: React.FC = () => {
    const [selected, setSelected] = useState<string[]>([]);
    const [guestEmails, setGuestEmails] = useState<boolean>(false);
    const [name, setName] = useState<string>("")
    const [email, setEmail] = useState<string>("")

    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
        e.preventDefault();
        setGuestEmails(!guestEmails);
    }

    const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        // Handle the form submission logic here
    }

    return (
        <div className={`w-full border-t lg:border-t-0 lg:border-l border-gray-200 p-4 flex flex-col items-center lg:items-start`}>
        <section className="max-w-[413px] w-full px-4 sm:px-0 sm:ml-4 flex flex-col md:items-start">
            <header>
                <h2 className="font-bold text-gray-800 text-lg mt-3">Enter Details</h2>
            </header>
            <form className="flex flex-col w-full mt-4 lg:mt-8 gap-6" onSubmit={handleSubmit}>
                <InputWithLabel 
                label={"Name"}
                email={name}
                setEmail={setName}
                required={true}
                />
                <InputWithLabel 
                email={email}
                setEmail={setEmail}
                required={true}
                />
                {!guestEmails && <Button onClick={handleClick} className="sm:w-28 h-9 text-xs bg-white border text-primary border-primary rounded-3xl hover:bg-primary-50">Add Guests</Button>}
                {guestEmails && <div className="grid w-full gap-1.5">
                    <Label htmlFor="guest-emails" className="font-semibold">Guest Emails</Label>
                    <TagInput
                    height={44}
                    className="focus:border-bg-primary"
                    style={{ boxShadow: 'none', borderColor: '#d1d5db', borderRadius: '6px'}}
                    inputProps={{
                        className: "focus:ring-0 focus:outline-none",
                        style: {
                            color: '#101828',
                            fontFamily: 'inherit'
                        }
                      }}
                    tagProps={{
                        style: {
                          height: '30px',
                          fontSize: '0.875rem', // equivalent to text-sm in Tailwind
                          backgroundColor: '#E4F0FA',
                          borderColor: '#D5E1FD',
                          color: '#101828',
                          border: '1px solid var(--primary-100, #D5E1FD)',
                          fontWeight: 500,
                          fontFamily: 'inherit'
                        }
                      }}
                    values={selected}
                    onChange={(values) => {
                        setSelected(values)
                    }}
                    />
                    <p className="text-xs text-gray-calendar-700">
                        Notify up to 10 additional guests of the scheduled event.
                    </p>
                </div>}
                <div className="grid w-full gap-3 font-sm font-medium">
                    <Label htmlFor="message">Please share anything that will help prepare for our meeting.</Label>
                    <Textarea id="message" className="h-28 focus-visible:ring-transparent transition duration-200 ease-in-out focus:border focus:border-primary"/>
                </div>
                <Button type="submit" className="sm:max-w-[136px] h-[48px] rounded-3xl">Schedule Event</Button>
            </form>
            <div className="mt-8 my-4">
                <footer className="block lg:hidden">
                    <button className="text-primary font-medium text-xs hover:underline">Cookie Settings</button>
                </footer>
            </div>
        </section>
    </div>
    );
};

export default EventDetails;