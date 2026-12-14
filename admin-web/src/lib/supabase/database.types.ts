export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      aceptaciones_legales: {
        Row: {
          aceptado_en: string
          perfil_id: string
          version_id: number
        }
        ComputedFields: never
        Insert: {
          aceptado_en?: string
          perfil_id: string
          version_id: number
        }
        Update: {
          aceptado_en?: string
          perfil_id?: string
          version_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "aceptaciones_legales_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aceptaciones_legales_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "versiones_legales"
            referencedColumns: ["id"]
          },
        ]
      }
      actividad: {
        Row: {
          accion: string
          actor_id: string | null
          creado_en: string
          detalle: Json | null
          entidad: string | null
          entidad_id: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          accion: string
          actor_id?: string | null
          creado_en?: string
          detalle?: Json | null
          entidad?: string | null
          entidad_id?: string | null
          id?: never
        }
        Update: {
          accion?: string
          actor_id?: string | null
          creado_en?: string
          detalle?: Json | null
          entidad?: string | null
          entidad_id?: string | null
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "actividad_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      alertas: {
        Row: {
          activa: boolean
          creado_en: string
          departamento_ids: number[]
          etapa_ids: number[]
          id: string
          nombre: string | null
          perfil_id: string
          tipo_obra_ids: number[]
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          creado_en?: string
          departamento_ids?: number[]
          etapa_ids?: number[]
          id?: string
          nombre?: string | null
          perfil_id: string
          tipo_obra_ids?: number[]
        }
        Update: {
          activa?: boolean
          creado_en?: string
          departamento_ids?: number[]
          etapa_ids?: number[]
          id?: string
          nombre?: string | null
          perfil_id?: string
          tipo_obra_ids?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "alertas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      avances: {
        Row: {
          cargada_sin_conexion: boolean
          codigo: string | null
          creado_en: string
          estado: Database["public"]["Enums"]["estado_moderacion"]
          etapa_anterior_id: number
          etapa_id: number
          id: string
          id_local: string
          lat: number | null
          lng: number | null
          monto_relevador: number | null
          motivo_id: number | null
          motivo_texto: string | null
          nota: string | null
          obra_id: string
          registrada_en: string
          relevador_id: string
          revisada_en: string | null
          revisada_por: string | null
          tanda_id: number | null
        }
        ComputedFields: never
        Insert: {
          cargada_sin_conexion?: boolean
          codigo?: string | null
          creado_en?: string
          estado?: Database["public"]["Enums"]["estado_moderacion"]
          etapa_anterior_id: number
          etapa_id: number
          id?: string
          id_local?: string
          lat?: number | null
          lng?: number | null
          monto_relevador?: number | null
          motivo_id?: number | null
          motivo_texto?: string | null
          nota?: string | null
          obra_id: string
          registrada_en?: string
          relevador_id: string
          revisada_en?: string | null
          revisada_por?: string | null
          tanda_id?: number | null
        }
        Update: {
          cargada_sin_conexion?: boolean
          codigo?: string | null
          creado_en?: string
          estado?: Database["public"]["Enums"]["estado_moderacion"]
          etapa_anterior_id?: number
          etapa_id?: number
          id?: string
          id_local?: string
          lat?: number | null
          lng?: number | null
          monto_relevador?: number | null
          motivo_id?: number | null
          motivo_texto?: string | null
          nota?: string | null
          obra_id?: string
          registrada_en?: string
          relevador_id?: string
          revisada_en?: string | null
          revisada_por?: string | null
          tanda_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "avances_etapa_anterior_id_fkey"
            columns: ["etapa_anterior_id"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avances_etapa_id_fkey"
            columns: ["etapa_id"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avances_motivo_id_fkey"
            columns: ["motivo_id"]
            isOneToOne: false
            referencedRelation: "motivos_rechazo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avances_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avances_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_publicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avances_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_relevador"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avances_relevador_id_fkey"
            columns: ["relevador_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avances_revisada_por_fkey"
            columns: ["revisada_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avances_tanda_id_fkey"
            columns: ["tanda_id"]
            isOneToOne: false
            referencedRelation: "tandas_moderacion"
            referencedColumns: ["id"]
          },
        ]
      }
      avisos: {
        Row: {
          creado_en: string
          cuerpo: string | null
          enlace: string | null
          id: number
          leido: boolean
          perfil_id: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          cuerpo?: string | null
          enlace?: string | null
          id?: never
          leido?: boolean
          perfil_id: string
          titulo: string
        }
        Update: {
          creado_en?: string
          cuerpo?: string | null
          enlace?: string | null
          id?: never
          leido?: boolean
          perfil_id?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "avisos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      config_mercadopago: {
        Row: {
          actualizado_en: string
          actualizado_por: string | null
          id: number
          modo: string
          prod_access_token: string | null
          prod_public_key: string | null
          sandbox_access_token: string | null
          sandbox_public_key: string | null
          webhook_secret: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          actualizado_por?: string | null
          id?: number
          modo?: string
          prod_access_token?: string | null
          prod_public_key?: string | null
          sandbox_access_token?: string | null
          sandbox_public_key?: string | null
          webhook_secret?: string | null
        }
        Update: {
          actualizado_en?: string
          actualizado_por?: string | null
          id?: number
          modo?: string
          prod_access_token?: string | null
          prod_public_key?: string | null
          sandbox_access_token?: string | null
          sandbox_public_key?: string | null
          webhook_secret?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "config_mercadopago_actualizado_por_fkey"
            columns: ["actualizado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      configuracion: {
        Row: {
          actualizado_en: string
          actualizado_por: string | null
          clave: string
          descripcion: string | null
          valor: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          actualizado_por?: string | null
          clave: string
          descripcion?: string | null
          valor: NonNullable<Json>
        }
        Update: {
          actualizado_en?: string
          actualizado_por?: string | null
          clave?: string
          descripcion?: string | null
          valor?: NonNullable<Json>
        }
        Relationships: []
      }
      departamentos: {
        Row: {
          id: number
          nombre: string
          provincia_id: number
        }
        ComputedFields: never
        Insert: {
          id?: never
          nombre: string
          provincia_id: number
        }
        Update: {
          id?: never
          nombre?: string
          provincia_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "departamentos_provincia_id_fkey"
            columns: ["provincia_id"]
            isOneToOne: false
            referencedRelation: "provincias"
            referencedColumns: ["id"]
          },
        ]
      }
      destacados: {
        Row: {
          codigo: string | null
          comentario: string | null
          contactos: number
          creado_en: string
          detalle: string | null
          entrega: string | null
          estado: Database["public"]["Enums"]["estado_destacado"]
          fin: string | null
          id: string
          imagen_path: string | null
          inicio: string | null
          nombre: string
          obra_id: string | null
          perfil_id: string
          precio: string | null
          unidades: string | null
          vistas: number
        }
        ComputedFields: never
        Insert: {
          codigo?: string | null
          comentario?: string | null
          contactos?: number
          creado_en?: string
          detalle?: string | null
          entrega?: string | null
          estado?: Database["public"]["Enums"]["estado_destacado"]
          fin?: string | null
          id?: string
          imagen_path?: string | null
          inicio?: string | null
          nombre: string
          obra_id?: string | null
          perfil_id: string
          precio?: string | null
          unidades?: string | null
          vistas?: number
        }
        Update: {
          codigo?: string | null
          comentario?: string | null
          contactos?: number
          creado_en?: string
          detalle?: string | null
          entrega?: string | null
          estado?: Database["public"]["Enums"]["estado_destacado"]
          fin?: string | null
          id?: string
          imagen_path?: string | null
          inicio?: string | null
          nombre?: string
          obra_id?: string | null
          perfil_id?: string
          precio?: string | null
          unidades?: string | null
          vistas?: number
        }
        Relationships: [
          {
            foreignKeyName: "destacados_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "destacados_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_publicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "destacados_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_relevador"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "destacados_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos_verificacion: {
        Row: {
          bytes: number | null
          creado_en: string
          etiqueta: string | null
          id: string
          mime: string | null
          nombre: string
          storage_path: string
          verificacion_id: string
        }
        ComputedFields: never
        Insert: {
          bytes?: number | null
          creado_en?: string
          etiqueta?: string | null
          id?: string
          mime?: string | null
          nombre: string
          storage_path: string
          verificacion_id: string
        }
        Update: {
          bytes?: number | null
          creado_en?: string
          etiqueta?: string | null
          id?: string
          mime?: string | null
          nombre?: string
          storage_path?: string
          verificacion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documentos_verificacion_verificacion_id_fkey"
            columns: ["verificacion_id"]
            isOneToOne: false
            referencedRelation: "verificaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas: {
        Row: {
          actualizado_en: string
          cargo: string | null
          cuit: string | null
          descripcion: string | null
          logo_path: string | null
          nombre_comercial: string | null
          perfil_id: string
          razon_social: string
          verificada: boolean
          web: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          cargo?: string | null
          cuit?: string | null
          descripcion?: string | null
          logo_path?: string | null
          nombre_comercial?: string | null
          perfil_id: string
          razon_social: string
          verificada?: boolean
          web?: string | null
          whatsapp?: string | null
        }
        Update: {
          actualizado_en?: string
          cargo?: string | null
          cuit?: string | null
          descripcion?: string | null
          logo_path?: string | null
          nombre_comercial?: string | null
          perfil_id?: string
          razon_social?: string
          verificada?: boolean
          web?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "empresas_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: true
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      etapas: {
        Row: {
          activo: boolean
          grupo: Database["public"]["Enums"]["grupo_etapa"]
          id: number
          nombre: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          grupo: Database["public"]["Enums"]["grupo_etapa"]
          id?: never
          nombre: string
          orden: number
        }
        Update: {
          activo?: boolean
          grupo?: Database["public"]["Enums"]["grupo_etapa"]
          id?: never
          nombre?: string
          orden?: number
        }
        Relationships: []
      }
      favoritos: {
        Row: {
          creado_en: string
          obra_id: string
          perfil_id: string
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          obra_id: string
          perfil_id: string
        }
        Update: {
          creado_en?: string
          obra_id?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favoritos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favoritos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_publicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favoritos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_relevador"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favoritos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fotos: {
        Row: {
          alto: number | null
          ancho: number | null
          avance_id: string | null
          bytes: number | null
          es_principal: boolean
          id: string
          miniatura_path: string | null
          nota: string | null
          obra_id: string
          orden: number
          reemplazada_por: string | null
          storage_path: string
          subida_en: string
          subida_por: string
          visible: boolean
        }
        ComputedFields: never
        Insert: {
          alto?: number | null
          ancho?: number | null
          avance_id?: string | null
          bytes?: number | null
          es_principal?: boolean
          id?: string
          miniatura_path?: string | null
          nota?: string | null
          obra_id: string
          orden?: number
          reemplazada_por?: string | null
          storage_path: string
          subida_en?: string
          subida_por: string
          visible?: boolean
        }
        Update: {
          alto?: number | null
          ancho?: number | null
          avance_id?: string | null
          bytes?: number | null
          es_principal?: boolean
          id?: string
          miniatura_path?: string | null
          nota?: string | null
          obra_id?: string
          orden?: number
          reemplazada_por?: string | null
          storage_path?: string
          subida_en?: string
          subida_por?: string
          visible?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "fotos_avance_id_fkey"
            columns: ["avance_id"]
            isOneToOne: false
            referencedRelation: "avances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fotos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fotos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_publicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fotos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_relevador"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fotos_reemplazada_por_fkey"
            columns: ["reemplazada_por"]
            isOneToOne: false
            referencedRelation: "fotos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fotos_subida_por_fkey"
            columns: ["subida_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      historial_precios_planes: {
        Row: {
          cambiado_por: string | null
          creado_en: string
          id: number
          plan: Database["public"]["Enums"]["plan_id"]
          precio_anterior: number | null
          precio_nuevo: number
          rige_desde: string
        }
        ComputedFields: never
        Insert: {
          cambiado_por?: string | null
          creado_en?: string
          id?: never
          plan: Database["public"]["Enums"]["plan_id"]
          precio_anterior?: number | null
          precio_nuevo: number
          rige_desde: string
        }
        Update: {
          cambiado_por?: string | null
          creado_en?: string
          id?: never
          plan?: Database["public"]["Enums"]["plan_id"]
          precio_anterior?: number | null
          precio_nuevo?: number
          rige_desde?: string
        }
        Relationships: [
          {
            foreignKeyName: "historial_precios_planes_plan_fkey"
            columns: ["plan"]
            isOneToOne: false
            referencedRelation: "planes"
            referencedColumns: ["id"]
          },
        ]
      }
      historial_valores: {
        Row: {
          cambiado_por: string | null
          cambio: string
          creado_en: string
          id: number
          rige_desde: string
        }
        ComputedFields: never
        Insert: {
          cambiado_por?: string | null
          cambio: string
          creado_en?: string
          id?: never
          rige_desde: string
        }
        Update: {
          cambiado_por?: string | null
          cambio?: string
          creado_en?: string
          id?: never
          rige_desde?: string
        }
        Relationships: []
      }
      liquidaciones: {
        Row: {
          cant_avances: number
          cant_obras: number
          comprobante: string | null
          corte: string
          creado_en: string
          estado: Database["public"]["Enums"]["estado_liquidacion"]
          id: string
          pagado_en: string | null
          pagado_por: string | null
          pagar_antes: string | null
          periodo: string
          relevador_id: string
          total: number
        }
        ComputedFields: never
        Insert: {
          cant_avances?: number
          cant_obras?: number
          comprobante?: string | null
          corte: string
          creado_en?: string
          estado?: Database["public"]["Enums"]["estado_liquidacion"]
          id?: string
          pagado_en?: string | null
          pagado_por?: string | null
          pagar_antes?: string | null
          periodo: string
          relevador_id: string
          total?: number
        }
        Update: {
          cant_avances?: number
          cant_obras?: number
          comprobante?: string | null
          corte?: string
          creado_en?: string
          estado?: Database["public"]["Enums"]["estado_liquidacion"]
          id?: string
          pagado_en?: string | null
          pagado_por?: string | null
          pagar_antes?: string | null
          periodo?: string
          relevador_id?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "liquidaciones_pagado_por_fkey"
            columns: ["pagado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "liquidaciones_relevador_id_fkey"
            columns: ["relevador_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      motivos_rechazo: {
        Row: {
          activo: boolean
          ambito: Database["public"]["Enums"]["ambito_motivo"]
          id: number
          nombre: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          ambito: Database["public"]["Enums"]["ambito_motivo"]
          id?: never
          nombre: string
          orden?: number
        }
        Update: {
          activo?: boolean
          ambito?: Database["public"]["Enums"]["ambito_motivo"]
          id?: never
          nombre?: string
          orden?: number
        }
        Relationships: []
      }
      notas_internas: {
        Row: {
          autor_id: string
          creado_en: string
          entidad: string
          entidad_id: string
          id: number
          texto: string
        }
        ComputedFields: never
        Insert: {
          autor_id: string
          creado_en?: string
          entidad: string
          entidad_id: string
          id?: never
          texto: string
        }
        Update: {
          autor_id?: string
          creado_en?: string
          entidad?: string
          entidad_id?: string
          id?: never
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "notas_internas_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      obras: {
        Row: {
          actualizado_en: string
          cargada_sin_conexion: boolean
          cartel: Database["public"]["Enums"]["cartel_obra"]
          codigo: string | null
          creado_en: string
          departamento_id: number | null
          direccion: string
          duplicada_de: string | null
          empresa_id: string | null
          empresa_texto: string | null
          estado: Database["public"]["Enums"]["estado_moderacion"]
          etapa_id: number
          id: string
          id_local: string
          info_comercial: Json | null
          lat: number
          lng: number
          localidad: string | null
          monto_relevador: number | null
          motivo_id: number | null
          motivo_texto: string | null
          nota: string | null
          oculta: boolean
          oculta_motivo: string | null
          precision_gps_m: number | null
          profesional_id: string | null
          profesional_texto: string | null
          provincia_id: number
          registrada_en: string
          relevador_id: string
          revisada_en: string | null
          revisada_por: string | null
          sincronizada_en: string
          tanda_id: number | null
          tipo_obra_id: number
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          cargada_sin_conexion?: boolean
          cartel?: Database["public"]["Enums"]["cartel_obra"]
          codigo?: string | null
          creado_en?: string
          departamento_id?: number | null
          direccion: string
          duplicada_de?: string | null
          empresa_id?: string | null
          empresa_texto?: string | null
          estado?: Database["public"]["Enums"]["estado_moderacion"]
          etapa_id: number
          id?: string
          id_local?: string
          info_comercial?: Json | null
          lat: number
          lng: number
          localidad?: string | null
          monto_relevador?: number | null
          motivo_id?: number | null
          motivo_texto?: string | null
          nota?: string | null
          oculta?: boolean
          oculta_motivo?: string | null
          precision_gps_m?: number | null
          profesional_id?: string | null
          profesional_texto?: string | null
          provincia_id: number
          registrada_en?: string
          relevador_id: string
          revisada_en?: string | null
          revisada_por?: string | null
          sincronizada_en?: string
          tanda_id?: number | null
          tipo_obra_id: number
        }
        Update: {
          actualizado_en?: string
          cargada_sin_conexion?: boolean
          cartel?: Database["public"]["Enums"]["cartel_obra"]
          codigo?: string | null
          creado_en?: string
          departamento_id?: number | null
          direccion?: string
          duplicada_de?: string | null
          empresa_id?: string | null
          empresa_texto?: string | null
          estado?: Database["public"]["Enums"]["estado_moderacion"]
          etapa_id?: number
          id?: string
          id_local?: string
          info_comercial?: Json | null
          lat?: number
          lng?: number
          localidad?: string | null
          monto_relevador?: number | null
          motivo_id?: number | null
          motivo_texto?: string | null
          nota?: string | null
          oculta?: boolean
          oculta_motivo?: string | null
          precision_gps_m?: number | null
          profesional_id?: string | null
          profesional_texto?: string | null
          provincia_id?: number
          registrada_en?: string
          relevador_id?: string
          revisada_en?: string | null
          revisada_por?: string | null
          sincronizada_en?: string
          tanda_id?: number | null
          tipo_obra_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "obras_departamento_id_fkey"
            columns: ["departamento_id"]
            isOneToOne: false
            referencedRelation: "departamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_duplicada_de_fkey"
            columns: ["duplicada_de"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_duplicada_de_fkey"
            columns: ["duplicada_de"]
            isOneToOne: false
            referencedRelation: "v_obras_publicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_duplicada_de_fkey"
            columns: ["duplicada_de"]
            isOneToOne: false
            referencedRelation: "v_obras_relevador"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_etapa_id_fkey"
            columns: ["etapa_id"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_motivo_id_fkey"
            columns: ["motivo_id"]
            isOneToOne: false
            referencedRelation: "motivos_rechazo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_profesional_id_fkey"
            columns: ["profesional_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_provincia_id_fkey"
            columns: ["provincia_id"]
            isOneToOne: false
            referencedRelation: "provincias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_relevador_id_fkey"
            columns: ["relevador_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_revisada_por_fkey"
            columns: ["revisada_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_tanda_id_fkey"
            columns: ["tanda_id"]
            isOneToOne: false
            referencedRelation: "tandas_moderacion"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_tipo_obra_id_fkey"
            columns: ["tipo_obra_id"]
            isOneToOne: false
            referencedRelation: "tipos_obra"
            referencedColumns: ["id"]
          },
        ]
      }
      organismos: {
        Row: {
          actualizado_en: string
          descripcion: string | null
          email_institucional: string | null
          nivel: string | null
          nombre: string
          perfil_id: string
          tipo_organismo: string | null
          verificado: boolean
          web: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          descripcion?: string | null
          email_institucional?: string | null
          nivel?: string | null
          nombre: string
          perfil_id: string
          tipo_organismo?: string | null
          verificado?: boolean
          web?: string | null
        }
        Update: {
          actualizado_en?: string
          descripcion?: string | null
          email_institucional?: string | null
          nivel?: string | null
          nombre?: string
          perfil_id?: string
          tipo_organismo?: string | null
          verificado?: boolean
          web?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organismos_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: true
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pagos: {
        Row: {
          creado_en: string
          estado: Database["public"]["Enums"]["estado_pago"]
          fecha: string
          id: string
          monto: number
          proveedor_ref: string | null
          recibo_path: string | null
          suscripcion_id: string
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          estado: Database["public"]["Enums"]["estado_pago"]
          fecha?: string
          id?: string
          monto: number
          proveedor_ref?: string | null
          recibo_path?: string | null
          suscripcion_id: string
        }
        Update: {
          creado_en?: string
          estado?: Database["public"]["Enums"]["estado_pago"]
          fecha?: string
          id?: string
          monto?: number
          proveedor_ref?: string | null
          recibo_path?: string | null
          suscripcion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pagos_suscripcion_id_fkey"
            columns: ["suscripcion_id"]
            isOneToOne: false
            referencedRelation: "suscripciones"
            referencedColumns: ["id"]
          },
        ]
      }
      perfiles: {
        Row: {
          actualizado_en: string
          avatar_path: string | null
          creado_en: string
          departamento_id: number | null
          email: string
          es_relevador: boolean
          estado: Database["public"]["Enums"]["estado_cuenta"]
          estado_admin: Database["public"]["Enums"]["estado_admin"] | null
          id: string
          motivo_bloqueo: string | null
          nombre: string
          proveedor: Database["public"]["Enums"]["proveedor_login"]
          rol_admin: Database["public"]["Enums"]["rol_admin"] | null
          telefono: string | null
          tipo_cuenta: Database["public"]["Enums"]["tipo_cuenta"]
          ultima_conexion: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          avatar_path?: string | null
          creado_en?: string
          departamento_id?: number | null
          email: string
          es_relevador?: boolean
          estado?: Database["public"]["Enums"]["estado_cuenta"]
          estado_admin?: Database["public"]["Enums"]["estado_admin"] | null
          id: string
          motivo_bloqueo?: string | null
          nombre?: string
          proveedor?: Database["public"]["Enums"]["proveedor_login"]
          rol_admin?: Database["public"]["Enums"]["rol_admin"] | null
          telefono?: string | null
          tipo_cuenta?: Database["public"]["Enums"]["tipo_cuenta"]
          ultima_conexion?: string | null
        }
        Update: {
          actualizado_en?: string
          avatar_path?: string | null
          creado_en?: string
          departamento_id?: number | null
          email?: string
          es_relevador?: boolean
          estado?: Database["public"]["Enums"]["estado_cuenta"]
          estado_admin?: Database["public"]["Enums"]["estado_admin"] | null
          id?: string
          motivo_bloqueo?: string | null
          nombre?: string
          proveedor?: Database["public"]["Enums"]["proveedor_login"]
          rol_admin?: Database["public"]["Enums"]["rol_admin"] | null
          telefono?: string | null
          tipo_cuenta?: Database["public"]["Enums"]["tipo_cuenta"]
          ultima_conexion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "perfiles_departamento_id_fkey"
            columns: ["departamento_id"]
            isOneToOne: false
            referencedRelation: "departamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      planes: {
        Row: {
          actualizado_en: string
          beneficios: string[]
          id: Database["public"]["Enums"]["plan_id"]
          nombre: string
          precio_mensual: number
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          beneficios?: string[]
          id: Database["public"]["Enums"]["plan_id"]
          nombre: string
          precio_mensual: number
        }
        Update: {
          actualizado_en?: string
          beneficios?: string[]
          id?: Database["public"]["Enums"]["plan_id"]
          nombre?: string
          precio_mensual?: number
        }
        Relationships: []
      }
      profesionales: {
        Row: {
          actualizado_en: string
          colegio: string | null
          descripcion: string | null
          especialidades: string[]
          matricula: string
          perfil_id: string
          profesion_id: number
          titulo: string | null
          vencimiento_matricula: string | null
          verificado: boolean
          web: string | null
          whatsapp: string | null
          zonas: number[]
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          colegio?: string | null
          descripcion?: string | null
          especialidades?: string[]
          matricula: string
          perfil_id: string
          profesion_id: number
          titulo?: string | null
          vencimiento_matricula?: string | null
          verificado?: boolean
          web?: string | null
          whatsapp?: string | null
          zonas?: number[]
        }
        Update: {
          actualizado_en?: string
          colegio?: string | null
          descripcion?: string | null
          especialidades?: string[]
          matricula?: string
          perfil_id?: string
          profesion_id?: number
          titulo?: string | null
          vencimiento_matricula?: string | null
          verificado?: boolean
          web?: string | null
          whatsapp?: string | null
          zonas?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "profesionales_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: true
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profesionales_profesion_id_fkey"
            columns: ["profesion_id"]
            isOneToOne: false
            referencedRelation: "profesiones"
            referencedColumns: ["id"]
          },
        ]
      }
      profesiones: {
        Row: {
          activo: boolean
          id: number
          nombre: string
          orden: number
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          id?: never
          nombre: string
          orden?: number
        }
        Update: {
          activo?: boolean
          id?: never
          nombre?: string
          orden?: number
        }
        Relationships: []
      }
      provincias: {
        Row: {
          activa: boolean
          id: number
          nombre: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          id?: never
          nombre: string
        }
        Update: {
          activa?: boolean
          id?: never
          nombre?: string
        }
        Relationships: []
      }
      relevadores: {
        Row: {
          actualizado_en: string
          alias_cobro: string
          creado_en: string
          departamento_id: number | null
          estado: Database["public"]["Enums"]["estado_relevador"]
          habilitado_en: string | null
          habilitado_por: string | null
          motivo_bloqueo: string | null
          perfil_id: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          alias_cobro: string
          creado_en?: string
          departamento_id?: number | null
          estado?: Database["public"]["Enums"]["estado_relevador"]
          habilitado_en?: string | null
          habilitado_por?: string | null
          motivo_bloqueo?: string | null
          perfil_id: string
        }
        Update: {
          actualizado_en?: string
          alias_cobro?: string
          creado_en?: string
          departamento_id?: number | null
          estado?: Database["public"]["Enums"]["estado_relevador"]
          habilitado_en?: string | null
          habilitado_por?: string | null
          motivo_bloqueo?: string | null
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "relevadores_departamento_id_fkey"
            columns: ["departamento_id"]
            isOneToOne: false
            referencedRelation: "departamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "relevadores_habilitado_por_fkey"
            columns: ["habilitado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "relevadores_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: true
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitud_adjuntos: {
        Row: {
          bytes: number | null
          creado_en: string
          id: string
          mime: string | null
          nombre: string
          solicitud_id: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          bytes?: number | null
          creado_en?: string
          id?: string
          mime?: string | null
          nombre: string
          solicitud_id: string
          storage_path: string
        }
        Update: {
          bytes?: number | null
          creado_en?: string
          id?: string
          mime?: string | null
          nombre?: string
          solicitud_id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "solicitud_adjuntos_solicitud_id_fkey"
            columns: ["solicitud_id"]
            isOneToOne: false
            referencedRelation: "solicitudes"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitudes: {
        Row: {
          clase: Database["public"]["Enums"]["clase_solicitud"]
          codigo: string | null
          creado_en: string
          detalle: string | null
          email: string
          estado: Database["public"]["Enums"]["estado_solicitud"]
          id: string
          mensaje: string
          nombre: string
          obra_id: string
          perfil_id: string | null
          resolucion: string | null
          resuelta_en: string | null
          resuelta_por: string | null
          telefono: string | null
        }
        ComputedFields: never
        Insert: {
          clase: Database["public"]["Enums"]["clase_solicitud"]
          codigo?: string | null
          creado_en?: string
          detalle?: string | null
          email: string
          estado?: Database["public"]["Enums"]["estado_solicitud"]
          id?: string
          mensaje: string
          nombre: string
          obra_id: string
          perfil_id?: string | null
          resolucion?: string | null
          resuelta_en?: string | null
          resuelta_por?: string | null
          telefono?: string | null
        }
        Update: {
          clase?: Database["public"]["Enums"]["clase_solicitud"]
          codigo?: string | null
          creado_en?: string
          detalle?: string | null
          email?: string
          estado?: Database["public"]["Enums"]["estado_solicitud"]
          id?: string
          mensaje?: string
          nombre?: string
          obra_id?: string
          perfil_id?: string | null
          resolucion?: string | null
          resuelta_en?: string | null
          resuelta_por?: string | null
          telefono?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "solicitudes_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitudes_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_publicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitudes_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_relevador"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitudes_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitudes_resuelta_por_fkey"
            columns: ["resuelta_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitudes_meta_ads: {
        Row: {
          cliente: string
          codigo: string | null
          contacto: string
          cotizacion: number | null
          creado_en: string
          desarrollo: string | null
          descripcion: string
          destino_url: string | null
          duracion: string
          email: string
          estado: Database["public"]["Enums"]["estado_ads"]
          fin: string | null
          id: string
          inicio: string | null
          material_url: string | null
          objetivo: string
          perfil_id: string
          presupuesto_estimado: string | null
          rubro: string | null
          telefono: string | null
          tiene_imagenes: boolean
          tiene_videos: boolean
          zona_pauta: string | null
        }
        ComputedFields: never
        Insert: {
          cliente: string
          codigo?: string | null
          contacto: string
          cotizacion?: number | null
          creado_en?: string
          desarrollo?: string | null
          descripcion: string
          destino_url?: string | null
          duracion: string
          email: string
          estado?: Database["public"]["Enums"]["estado_ads"]
          fin?: string | null
          id?: string
          inicio?: string | null
          material_url?: string | null
          objetivo: string
          perfil_id: string
          presupuesto_estimado?: string | null
          rubro?: string | null
          telefono?: string | null
          tiene_imagenes?: boolean
          tiene_videos?: boolean
          zona_pauta?: string | null
        }
        Update: {
          cliente?: string
          codigo?: string | null
          contacto?: string
          cotizacion?: number | null
          creado_en?: string
          desarrollo?: string | null
          descripcion?: string
          destino_url?: string | null
          duracion?: string
          email?: string
          estado?: Database["public"]["Enums"]["estado_ads"]
          fin?: string | null
          id?: string
          inicio?: string | null
          material_url?: string | null
          objetivo?: string
          perfil_id?: string
          presupuesto_estimado?: string | null
          rubro?: string | null
          telefono?: string | null
          tiene_imagenes?: boolean
          tiene_videos?: boolean
          zona_pauta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "solicitudes_meta_ads_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      suscripciones: {
        Row: {
          actualizado_en: string
          creado_en: string
          desde: string
          estado: Database["public"]["Enums"]["estado_suscripcion"]
          id: string
          perfil_id: string
          plan: Database["public"]["Enums"]["plan_id"]
          precio: number
          proveedor: string
          proveedor_ref: string | null
          proximo_cobro: string | null
          vigente_hasta: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          creado_en?: string
          desde?: string
          estado?: Database["public"]["Enums"]["estado_suscripcion"]
          id?: string
          perfil_id: string
          plan: Database["public"]["Enums"]["plan_id"]
          precio: number
          proveedor?: string
          proveedor_ref?: string | null
          proximo_cobro?: string | null
          vigente_hasta?: string | null
        }
        Update: {
          actualizado_en?: string
          creado_en?: string
          desde?: string
          estado?: Database["public"]["Enums"]["estado_suscripcion"]
          id?: string
          perfil_id?: string
          plan?: Database["public"]["Enums"]["plan_id"]
          precio?: number
          proveedor?: string
          proveedor_ref?: string | null
          proximo_cobro?: string | null
          vigente_hasta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suscripciones_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tandas_moderacion: {
        Row: {
          cerrada: boolean
          desde: string
          hasta: string
          id: number
        }
        ComputedFields: never
        Insert: {
          cerrada?: boolean
          desde: string
          hasta: string
          id?: never
        }
        Update: {
          cerrada?: boolean
          desde?: string
          hasta?: string
          id?: never
        }
        Relationships: []
      }
      textos_legales: {
        Row: {
          donde: string | null
          id: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          donde?: string | null
          id: string
          titulo: string
        }
        Update: {
          donde?: string | null
          id?: string
          titulo?: string
        }
        Relationships: []
      }
      tipos_obra: {
        Row: {
          activo: boolean
          creado_en: string
          id: number
          nombre: string
          orden: number
          valor_relevador: number
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          creado_en?: string
          id?: never
          nombre: string
          orden?: number
          valor_relevador?: number
        }
        Update: {
          activo?: boolean
          creado_en?: string
          id?: never
          nombre?: string
          orden?: number
          valor_relevador?: number
        }
        Relationships: []
      }
      verificaciones: {
        Row: {
          codigo: string | null
          creado_en: string
          estado: Database["public"]["Enums"]["estado_verificacion"]
          id: string
          motivo_id: number | null
          motivo_texto: string | null
          nota_interna: string | null
          perfil_id: string
          revisado_en: string | null
          revisado_por: string | null
          tipo_cuenta: Database["public"]["Enums"]["tipo_cuenta"]
          vence_respuesta: string
        }
        ComputedFields: never
        Insert: {
          codigo?: string | null
          creado_en?: string
          estado?: Database["public"]["Enums"]["estado_verificacion"]
          id?: string
          motivo_id?: number | null
          motivo_texto?: string | null
          nota_interna?: string | null
          perfil_id: string
          revisado_en?: string | null
          revisado_por?: string | null
          tipo_cuenta: Database["public"]["Enums"]["tipo_cuenta"]
          vence_respuesta?: string
        }
        Update: {
          codigo?: string | null
          creado_en?: string
          estado?: Database["public"]["Enums"]["estado_verificacion"]
          id?: string
          motivo_id?: number | null
          motivo_texto?: string | null
          nota_interna?: string | null
          perfil_id?: string
          revisado_en?: string | null
          revisado_por?: string | null
          tipo_cuenta?: Database["public"]["Enums"]["tipo_cuenta"]
          vence_respuesta?: string
        }
        Relationships: [
          {
            foreignKeyName: "verificaciones_motivo_id_fkey"
            columns: ["motivo_id"]
            isOneToOne: false
            referencedRelation: "motivos_rechazo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verificaciones_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verificaciones_revisado_por_fkey"
            columns: ["revisado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      versiones_legales: {
        Row: {
          contenido: string
          id: number
          publicado_en: string
          publicado_por: string | null
          texto_id: string
          version: string
        }
        ComputedFields: never
        Insert: {
          contenido: string
          id?: never
          publicado_en?: string
          publicado_por?: string | null
          texto_id: string
          version: string
        }
        Update: {
          contenido?: string
          id?: never
          publicado_en?: string
          publicado_por?: string | null
          texto_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "versiones_legales_publicado_por_fkey"
            columns: ["publicado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "versiones_legales_texto_id_fkey"
            columns: ["texto_id"]
            isOneToOne: false
            referencedRelation: "textos_legales"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_destacados_activos: {
        Row: {
          departamento: string | null
          detalle: string | null
          direccion: string | null
          empresa: string | null
          entrega: string | null
          etapa: string | null
          fin: string | null
          id: string | null
          imagen_path: string | null
          inicio: string | null
          localidad: string | null
          nombre: string | null
          obra_id: string | null
          precio: string | null
          tipo: string | null
          unidades: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "destacados_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "destacados_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_publicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "destacados_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "v_obras_relevador"
            referencedColumns: ["id"]
          },
        ]
      }
      v_directorio: {
        Row: {
          departamento_id: number | null
          descripcion: string | null
          especialidades: string[] | null
          id: string | null
          imagen_path: string | null
          matricula: string | null
          nombre: string | null
          plan: Database["public"]["Enums"]["plan_id"] | null
          rubro: string | null
          tipo: Database["public"]["Enums"]["tipo_cuenta"] | null
          titulo: string | null
          vencimiento_matricula: string | null
          web: string | null
          whatsapp: string | null
          zonas: number[] | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_obras_publicas: {
        Row: {
          actualizado_en: string | null
          cantidad_fotos: number | null
          cartel: Database["public"]["Enums"]["cartel_obra"] | null
          codigo: string | null
          departamento: string | null
          departamento_id: number | null
          direccion: string | null
          etapa: string | null
          etapa_id: number | null
          grupo: Database["public"]["Enums"]["grupo_etapa"] | null
          id: string | null
          lat: number | null
          lng: number | null
          localidad: string | null
          miniatura_path: string | null
          provincia: string | null
          tipo: string | null
          tipo_obra_id: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "obras_departamento_id_fkey"
            columns: ["departamento_id"]
            isOneToOne: false
            referencedRelation: "departamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_etapa_id_fkey"
            columns: ["etapa_id"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_tipo_obra_id_fkey"
            columns: ["tipo_obra_id"]
            isOneToOne: false
            referencedRelation: "tipos_obra"
            referencedColumns: ["id"]
          },
        ]
      }
      v_obras_relevador: {
        Row: {
          actualizado_en: string | null
          codigo: string | null
          departamento: string | null
          direccion: string | null
          estado: Database["public"]["Enums"]["estado_moderacion"] | null
          etapa: string | null
          etapa_id: number | null
          grupo: Database["public"]["Enums"]["grupo_etapa"] | null
          id: string | null
          lat: number | null
          lng: number | null
          localidad: string | null
          mia: boolean | null
          miniatura_path: string | null
          tipo: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "obras_etapa_id_fkey"
            columns: ["etapa_id"]
            isOneToOne: false
            referencedRelation: "etapas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_observatorio_basico: {
        Row: {
          departamentos: number | null
          nuevas_mes: number | null
          obras_activas: number | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      config_int: {
        Args: { p_clave: string; p_defecto: number }
        Returns: number
      }
      distancia_m: {
        Args: { lat1: number; lat2: number; lng1: number; lng2: number }
        Returns: number
      }
      es_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      es_relevador: { Args: Record<PropertyKey, never>; Returns: boolean }
      es_relevador_habilitado: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      es_sistema: { Args: Record<PropertyKey, never>; Returns: boolean }
      es_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      generar_liquidaciones: { Args: { p_periodo: string }; Returns: number }
      obras_cercanas: {
        Args: { p_lat: number; p_lng: number; p_radio_m?: number }
        Returns: {
          codigo: string
          direccion: string
          distancia_m: number
          estado: Database["public"]["Enums"]["estado_moderacion"]
          etapa: string
          id: string
          tipo: string
        }[]
      }
      plan_actual: {
        Args: { uid?: string }
        Returns: Database["public"]["Enums"]["plan_id"]
      }
      reemplazar_foto: {
        Args: {
          p_foto_id: string
          p_miniatura_path?: string
          p_storage_path: string
        }
        Returns: string
      }
      sumarme_como_relevador: {
        Args: { p_alias_cobro: string; p_departamento_id?: number }
        Returns: undefined
      }
      tiene_plan_pago: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      ambito_motivo: "obra" | "registro"
      cartel_obra: "tecnico" | "comercial" | "ambos" | "ninguno"
      clase_solicitud: "reclamo" | "retiro"
      estado_admin: "activo" | "invitado" | "suspendido"
      estado_ads: "nueva" | "cotizada" | "curso" | "terminada" | "descartada"
      estado_cuenta: "activo" | "verificacion" | "bloqueado"
      estado_destacado:
        | "solicitud"
        | "programado"
        | "activo"
        | "finalizado"
        | "rechazado"
      estado_liquidacion: "abierta" | "cerrada" | "pagada"
      estado_moderacion: "pendiente" | "aprobada" | "rechazada" | "duplicada"
      estado_pago: "pagado" | "rechazado" | "pendiente" | "reintegrado"
      estado_relevador: "pendiente" | "habilitado" | "suspendido" | "bloqueado"
      estado_solicitud: "nueva" | "gestion" | "aceptada" | "rechazada"
      estado_suscripcion:
        | "pendiente"
        | "activa"
        | "cancela"
        | "cancelada"
        | "vencida"
      estado_verificacion: "pendiente" | "esperando" | "aprobado" | "rechazado"
      grupo_etapa: "proximas" | "construccion" | "finalizadas"
      plan_id: "basico" | "plus" | "premium"
      proveedor_login: "email" | "google"
      rol_admin: "super_admin" | "admin"
      tipo_cuenta: "publico" | "profesional" | "empresa" | "organismo"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      ambito_motivo: ["obra", "registro"],
      cartel_obra: ["tecnico", "comercial", "ambos", "ninguno"],
      clase_solicitud: ["reclamo", "retiro"],
      estado_admin: ["activo", "invitado", "suspendido"],
      estado_ads: ["nueva", "cotizada", "curso", "terminada", "descartada"],
      estado_cuenta: ["activo", "verificacion", "bloqueado"],
      estado_destacado: [
        "solicitud",
        "programado",
        "activo",
        "finalizado",
        "rechazado",
      ],
      estado_liquidacion: ["abierta", "cerrada", "pagada"],
      estado_moderacion: ["pendiente", "aprobada", "rechazada", "duplicada"],
      estado_pago: ["pagado", "rechazado", "pendiente", "reintegrado"],
      estado_relevador: ["pendiente", "habilitado", "suspendido", "bloqueado"],
      estado_solicitud: ["nueva", "gestion", "aceptada", "rechazada"],
      estado_suscripcion: [
        "pendiente",
        "activa",
        "cancela",
        "cancelada",
        "vencida",
      ],
      estado_verificacion: ["pendiente", "esperando", "aprobado", "rechazado"],
      grupo_etapa: ["proximas", "construccion", "finalizadas"],
      plan_id: ["basico", "plus", "premium"],
      proveedor_login: ["email", "google"],
      rol_admin: ["super_admin", "admin"],
      tipo_cuenta: ["publico", "profesional", "empresa", "organismo"],
    },
  },
} as const

