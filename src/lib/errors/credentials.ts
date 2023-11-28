export class CredentialsError extends Error {
    public status: number;
    public service: string;
    public location?: string;
    public details?: any;

    constructor(payload: CredentialsErrorPayload) {
        super(payload.message);
        this.name = 'CredentialsError';
        this.status = payload.status;
        this.service = payload.service;
        this.location = payload.location;
        this.details = payload.details;

        if (process.env.VERCEL_ENV === 'production') {
            this.location = undefined;
            this.details = `An error occured in the ${this.service} service.`;
        }
    }
}

export interface CredentialsErrorPayload {
    message: string;
    status: number;
    service: string;
    location?: string;
    details?: any;
}
