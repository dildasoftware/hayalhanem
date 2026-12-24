import type { Metadata } from 'next';
import DreamDetail from '../../../../components/dashboard/DreamDetail';

export const metadata: Metadata = { title: 'Hayalim', robots: { index: false } };

export default function DreamPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { status?: string };
}) {
  return <DreamDetail id={params.id} suggested={searchParams.status} />;
}
