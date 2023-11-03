import EventType from "./event-type";

const EventTypePage = async({ params: { username, eventType } }: { params: { username: string, eventType: string } }) => {
    return (
        <EventType />
    )
}

export default EventTypePage;