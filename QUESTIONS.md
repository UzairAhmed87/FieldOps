# Questions for Product/Engineering Team

While building the FieldOps MVP, the following questions arose. In a real-world scenario, these would have been clarified before or during development:

1.  **Job Reassignment Logic**: If a technician is already in the middle of a job (`in-progress`), can an Admin reassign it to someone else? *Decision: Currently, Admins can reassign any job, but this might cause data integrity issues in production.*
2.  **Location Precision**: Is the 100m geofence too strict for rural areas? *Decision: Implemented 100m as a baseline, but this should likely be a configurable setting per job category.*
3.  **Technician Skills**: Can a technician qualify for a job if they match *any* skill, or must they match *all* required categories? *Decision: Implemented "any match" logic for the highlighter.*
4.  **Soft Deletes**: Should data (Jobs/Users) be permanently deleted or archived? *Decision: Proceeded with hard deletes for the MVP to keep DB local storage minimal, but recommended soft deletes for production.*
5.  **Multi-Technician Jobs**: Do we ever have a single job assigned to a team? *Decision: Assumed 1 job = 1 technician for simplicity.*
