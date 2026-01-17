
import { createClient } from '@supabase/supabase-js';
import { SocialEntry } from '../types';

const supabaseUrl = 'https://kkibllaxtgtjmazpyxkk.supabase.co';
const supabaseAnonKey = 'sb_publishable_fDGbrhl7E3QsgxtpEqMuBQ_LgTY7xmq';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Mapeia o objeto do Frontend para o padrão do Banco de Dados (snake_case)
 * Garante que os dados enviados estejam em conformidade com o schema
 */
export const mapToDb = (entry: SocialEntry) => {
  return {
    id: entry.id,
    timestamp: entry.timestamp || new Date().toISOString(),
    name: entry.name || 'Sem Nome',
    birth_date: entry.birthDate || null,
    address: entry.address || null,
    phone: entry.phone || null,
    marital_status: entry.maritalStatus || null,
    household_count: Number(entry.householdCount) || 1,
    cpf: entry.cpf || null,
    has_children: !!entry.hasChildren,
    has_elderly: !!entry.hasElderly,
    income: entry.income || null,
    work_status: entry.workStatus || null,
    demand_type: entry.demandType || [],
    description: entry.description || '',
    request_details: entry.requestDetails || '',
    actions_taken: entry.actionsTaken || [],
    responsible_name: entry.responsibleName || 'Operador',
    responsible_role: entry.responsibleRole || null,
    notes: entry.notes || '',
    follow_up_date: entry.followUpDate || null
  };
};

/**
 * Mapeia a linha do Banco de Dados para o objeto do Frontend (camelCase)
 * Realiza validações básicas e garante integridade dos tipos
 */
export const mapFromDb = (dbRow: any): SocialEntry => {
  return {
    id: dbRow.id,
    timestamp: dbRow.timestamp,
    name: dbRow.name || '',
    birthDate: dbRow.birth_date || '',
    address: dbRow.address || '',
    phone: dbRow.phone || '',
    maritalStatus: dbRow.marital_status || '',
    householdCount: Number(dbRow.household_count) || 1,
    cpf: dbRow.cpf || '',
    hasChildren: !!dbRow.has_children,
    hasElderly: !!dbRow.has_elderly,
    income: dbRow.income || '',
    workStatus: dbRow.work_status || '',
    demandType: Array.isArray(dbRow.demand_type) ? dbRow.demand_type : [],
    description: dbRow.description || '',
    requestDetails: dbRow.request_details || '',
    actionsTaken: Array.isArray(dbRow.actions_taken) ? dbRow.actions_taken : [],
    responsibleName: dbRow.responsible_name || '',
    responsibleRole: dbRow.responsible_role || '',
    notes: dbRow.notes || '',
    followUpDate: dbRow.follow_up_date || undefined
  };
};
