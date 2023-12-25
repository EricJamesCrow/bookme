const EditEventTypePage = async ({ params: { id } }: { params: { id: number } }) => {
    return (
        <div>
            <h1>{`Event type id: ${id}`}</h1>
        </div>
    );
}

export default EditEventTypePage;