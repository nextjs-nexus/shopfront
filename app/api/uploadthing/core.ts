import { createUploadthing, type FileRouter } from 'uploadthing/next';
import { UploadThingError } from 'uploadthing/server';
import { auth } from '@/auth';
import { isReadOnlyAdmin, READ_ONLY_MESSAGE } from '@/lib/auth-guard';

const f = createUploadthing();

export const ourFileRouter = {
  // Product images, uploaded from the admin product form
  imageUploader: f({
    image: { maxFileSize: '4MB' },
  })
    .middleware(async () => {
      const session = await auth();
      if (session?.user?.role !== 'admin') {
        throw new UploadThingError('Unauthorized');
      }
      if (isReadOnlyAdmin(session.user.email)) {
        throw new UploadThingError(READ_ONLY_MESSAGE);
      }
      return { userId: session.user.id };
    })
    .onUploadComplete(async ({ metadata }) => {
      return { uploadedBy: metadata.userId };
    }),
} satisfies FileRouter;
export type OurFileRouter = typeof ourFileRouter;
