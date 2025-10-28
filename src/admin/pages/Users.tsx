import React, { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { User, UserRole } from '@/types';
import { useTranslation } from '@/lib/i18n';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { PlusCircle } from 'lucide-react';

export default function Users() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<UserRole | ''>('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin-users', { query, role, page, pageSize }],
    queryFn: () => api.adminListUsers({ query: query || undefined, role: role || undefined, page, pageSize }),
    keepPreviousData: true,
  });

  const approveMut = useMutation({
    mutationFn: ({ id, isApproved }: { id: string; isApproved: boolean }) => api.adminDriverApproval(id, isApproved),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('admin.users.title') || 'Usuarios'}</CardTitle>
        <CardDescription>Gestiona todos los usuarios del sistema.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <Input
            value={query}
            onChange={(e) => { setPage(1); setQuery(e.target.value); }}
            placeholder={t('admin.users.searchPlaceholder') || 'Buscar por nombre o email...'}
            className="w-full sm:w-72"
          />
          <Select value={role} onValueChange={(value) => { setPage(1); setRole(value as any); }}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder={t('admin.users.allRoles') || 'Todos los roles'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">{t('admin.users.allRoles') || 'Todos los roles'}</SelectItem>
              <SelectItem value={UserRole.PASSENGER}>{t('roles.passenger')}</SelectItem>
              <SelectItem value={UserRole.DRIVER}>{t('roles.driver')}</SelectItem>
              <SelectItem value={UserRole.ADMIN}>{t('admin.users.role.admin') || 'Admin'}</SelectItem>
            </SelectContent>
          </Select>
          <Button className="ml-auto">
            <PlusCircle className="mr-2 h-4 w-4" />
            Añadir Usuario
          </Button>
        </div>

        <div className="rounded-md border border-brand-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('admin.users.columns.name') || 'Nombre'}</TableHead>
                <TableHead>{t('admin.users.columns.email') || 'Email'}</TableHead>
                <TableHead>{t('admin.users.columns.role') || 'Rol'}</TableHead>
                <TableHead>{t('admin.users.columns.approved') || 'Aprobado'}</TableHead>
                <TableHead><span className="sr-only">{t('admin.users.columns.actions') || 'Acciones'}</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="h-24 text-center text-brand-secondary">{t('admin.users.loading') || 'Cargando...'}</TableCell></TableRow>
              ) : isError ? (
                <TableRow><TableCell colSpan={5} className="h-24 text-center text-red-400">{t('admin.users.error') || 'Error al cargar usuarios'}</TableCell></TableRow>
              ) : items.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="h-24 text-center text-brand-secondary">{t('admin.users.empty') || 'Sin resultados'}</TableCell></TableRow>
              ) : (
                items.map((u: User) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.name}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell><Badge variant="secondary">{u.role}</Badge></TableCell>
                    <TableCell>
                      {u.role === UserRole.DRIVER ? (
                        <Badge variant={((u as any).isApproved) ? 'success' : 'warning'}>
                          {(u as any).isApproved ? (t('admin.users.approval.yes') || 'Sí') : (t('admin.users.approval.pending') || 'Pendiente')}
                        </Badge>
                      ) : (
                        <span className="text-brand-secondary/50">N/A</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {u.role === UserRole.DRIVER && (
                        <Button 
                          variant="outline" 
                          size="sm"
                          disabled={approveMut.isPending}
                          onClick={() => approveMut.mutate({ id: u.id, isApproved: !(u as any).isApproved })}
                        >
                          {(u as any).isApproved ? (t('admin.users.actions.revoke') || 'Revocar') : (t('admin.users.actions.approve') || 'Aprobar')}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between">
        <div className="text-sm text-brand-secondary">
          {t('common.total') || 'Total'}: {total}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >{t('common.prev') || 'Anterior'}</Button>
          <span className="text-sm font-medium">{page} / {totalPages}</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
          >{t('common.next') || 'Siguiente'}</Button>
        </div>
      </CardFooter>
    </Card>
  );
}
