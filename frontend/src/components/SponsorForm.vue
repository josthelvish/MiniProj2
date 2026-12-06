<template>
  <form class="entity-form" @submit.prevent="submit()">
    <p class="text-muted small">
      Os campos assinalados com <span class="required-mark">*</span> são
      obrigatórios.
    </p>

    <fieldset>
      <legend>Dados gerais</legend>
      <div class="form-group">
        <label for="sponsor-name"
          >Nome <span class="required-mark" aria-hidden="true">*</span></label
        >
        <input
          id="sponsor-name"
          v-model.trim="form.name"
          type="text"
          class="form-control form-control-lg"
          placeholder="nome do patrocinador"
          maxlength="100"
          required
        />
      </div>
      <div class="form-group">
        <label for="sponsor-type">Tipo</label>
        <select
          id="sponsor-type"
          v-model="form.type"
          class="form-control form-control-lg"
        >
          <option value="">-- seleciona o tipo --</option>
          <option
            v-for="type of sponsorTypes"
            :key="type.value"
            :value="type.value"
            >{{ type.label }}</option
          >
        </select>
      </div>
      <div class="form-group">
        <label for="sponsor-description">Descrição</label>
        <textarea
          id="sponsor-description"
          v-model="form.description"
          class="form-control"
          rows="3"
          placeholder="breve descrição do patrocinador"
        ></textarea>
      </div>
      <div class="custom-control custom-checkbox">
        <input
          id="sponsor-active"
          v-model="form.active"
          type="checkbox"
          class="custom-control-input"
        />
        <label class="custom-control-label" for="sponsor-active">Ativo</label>
      </div>
    </fieldset>

    <fieldset>
      <legend>Contacto</legend>
      <div class="form-row">
        <div class="form-group col-md-6">
          <label for="sponsor-email">Email</label>
          <input
            id="sponsor-email"
            v-model.trim="form.contact.email"
            type="email"
            class="form-control form-control-lg"
            placeholder="nome@exemplo.pt"
            autocomplete="email"
          />
        </div>
        <div class="form-group col-md-6">
          <label for="sponsor-phone">Telefone</label>
          <input
            id="sponsor-phone"
            v-model.trim="form.contact.phone"
            type="tel"
            class="form-control form-control-lg"
            placeholder="+351 000 000 000"
            autocomplete="tel"
          />
        </div>
      </div>
    </fieldset>

    <fieldset>
      <legend>Localização</legend>
      <div class="form-row">
        <div class="form-group col-md-4">
          <label for="sponsor-city">Cidade</label>
          <input
            id="sponsor-city"
            v-model.trim="form.location.city"
            type="text"
            class="form-control form-control-lg"
          />
        </div>
        <div class="form-group col-md-4">
          <label for="sponsor-district">Distrito</label>
          <input
            id="sponsor-district"
            v-model.trim="form.location.district"
            type="text"
            class="form-control form-control-lg"
          />
        </div>
        <div class="form-group col-md-4">
          <label for="sponsor-country">País</label>
          <input
            id="sponsor-country"
            v-model.trim="form.location.country"
            type="text"
            class="form-control form-control-lg"
          />
        </div>
      </div>
    </fieldset>

    <fieldset>
      <legend>Links</legend>
      <div class="form-row align-items-center">
        <div class="form-group col-md-9">
          <label for="sponsor-logo">Logótipo (URL)</label>
          <input
            id="sponsor-logo"
            v-model.trim="form.links.logo"
            type="url"
            class="form-control form-control-lg"
            placeholder="https://…/logotipo.png"
          />
        </div>
        <figure class="image-preview col-md-3">
          <img
            v-if="form.links.logo && !logoError"
            :src="form.links.logo"
            alt="Logótipo do patrocinador"
            @error="logoError = true"
          />
          <span v-else class="preview-placeholder" aria-hidden="true">{{
            initial
          }}</span>
          <figcaption>Pré-visualização</figcaption>
        </figure>
      </div>
      <div class="form-group">
        <label for="sponsor-website">Website</label>
        <input
          id="sponsor-website"
          v-model.trim="form.links.website"
          type="url"
          class="form-control form-control-lg"
          placeholder="https://www.exemplo.pt"
        />
      </div>
    </fieldset>

    <fieldset>
      <legend>Patrocínio</legend>
      <div class="form-row">
        <div class="form-group col-md-4">
          <label for="sponsor-start-date">Data de início</label>
          <input
            id="sponsor-start-date"
            v-model="form.sponsorship.start_date"
            type="date"
            class="form-control form-control-lg"
          />
        </div>
        <div class="form-group col-md-4">
          <label for="sponsor-end-date">Data de fim</label>
          <input
            id="sponsor-end-date"
            v-model="form.sponsorship.end_date"
            type="date"
            class="form-control form-control-lg"
            :min="form.sponsorship.start_date || null"
          />
        </div>
        <div class="form-group col-md-4">
          <label for="sponsor-amount">Montante</label>
          <div class="input-group input-group-lg">
            <input
              id="sponsor-amount"
              v-model="form.sponsorship.amount"
              type="number"
              min="0"
              step="0.01"
              class="form-control"
              aria-describedby="sponsor-amount-currency"
            />
            <div class="input-group-append">
              <span id="sponsor-amount-currency" class="input-group-text"
                >€</span
              >
            </div>
          </div>
        </div>
      </div>
    </fieldset>

    <!-- conteúdo adicional (na edição: componente "Animais associados") -->
    <slot></slot>

    <div class="form-actions">
      <button type="submit" class="btn btn-outline-success btn-lg mr-2">
        <i class="fas fa-save" aria-hidden="true"></i> {{ submitLabel }}
      </button>
      <router-link
        :to="{ name: 'listSponsors' }"
        class="btn btn-outline-danger btn-lg"
      >
        <i class="fas fa-times" aria-hidden="true"></i> CANCELAR
      </router-link>
    </div>
  </form>
</template>

<script>
import { SPONSOR_TYPES } from "@/utils/domain";
import { toDateInput } from "@/utils/format";

function emptySponsor() {
  return {
    name: "",
    type: "",
    description: "",
    contact: { email: "", phone: "" },
    location: { city: "", district: "", country: "Portugal" },
    links: { logo: "", website: "" },
    sponsorship: { start_date: "", end_date: "", amount: "" },
    active: true
  };
}

// Cópia do patrocinador completada com a estrutura que o formulário espera
// (os documentos podem não ter todos os objetos) e com as datas no formato do campo.
function toForm(sponsor) {
  const base = emptySponsor();
  if (!sponsor) return base;
  const copy = JSON.parse(JSON.stringify(sponsor));
  const sponsorship = { ...base.sponsorship, ...copy.sponsorship };
  return {
    ...base,
    ...copy,
    type: copy.type || "",
    contact: { ...base.contact, ...copy.contact },
    location: { ...base.location, ...copy.location },
    links: { ...base.links, ...copy.links },
    sponsorship: {
      start_date: toDateInput(sponsorship.start_date),
      end_date: toDateInput(sponsorship.end_date),
      amount: sponsorship.amount == null ? "" : sponsorship.amount
    }
  };
}

// Formulário de patrocinador, partilhado pelas vistas Adicionar e Editar.
// Emite "submit" com os dados do formulário quando este é válido.
export default {
  name: "SponsorForm",
  props: {
    sponsor: { type: Object, default: null },
    submitLabel: { type: String, default: "ADICIONAR" }
  },
  data() {
    return {
      form: toForm(this.sponsor),
      sponsorTypes: SPONSOR_TYPES,
      logoError: false
    };
  },
  computed: {
    initial() {
      return (this.form.name.charAt(0) || "?").toUpperCase();
    }
  },
  watch: {
    "form.links.logo"() {
      this.logoError = false;
    }
  },
  methods: {
    submit() {
      const { start_date, end_date } = this.form.sponsorship;
      if (start_date && end_date && end_date < start_date) {
        this.$alert(
          "A data de fim não pode ser anterior à data de início.",
          "Erro de validação do formulário",
          "error"
        );
        return;
      }
      this.$emit("submit", JSON.parse(JSON.stringify(this.form)));
    }
  }
};
</script>

<style scoped>
.entity-form fieldset {
  border-top: 1px solid #dee2e6;
  padding-top: 1rem;
  margin-bottom: 1.5rem;
}
.entity-form legend {
  font-size: 1.15rem;
  font-weight: 700;
  color: #2c3e50;
  text-transform: uppercase;
  width: auto;
  padding-right: 0.75rem;
}
.required-mark {
  color: #dc3545;
}
.image-preview {
  margin: 0;
  text-align: center;
}
.image-preview img,
.preview-placeholder {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  object-fit: contain;
  border: 1px solid #dee2e6;
  border-radius: 0.5rem;
  background: #e9ecef;
  color: #6c757d;
  font-size: 2rem;
  font-weight: 700;
}
.image-preview figcaption {
  font-size: 0.75rem;
  color: #6c757d;
  margin-top: 0.25rem;
}
@media (max-width: 767.98px) {
  .form-actions .btn {
    display: block;
    width: 100%;
    margin: 0 0 0.5rem;
  }
}
</style>
