<template>
  <form class="entity-form" @submit.prevent="submit()">
    <p class="text-muted small">
      Os campos assinalados com <span class="required-mark">*</span> são
      obrigatórios.
    </p>

    <fieldset>
      <legend>Dados gerais</legend>
      <div class="form-group">
        <label for="expert-name"
          >Nome <span class="required-mark" aria-hidden="true">*</span></label
        >
        <input
          id="expert-name"
          v-model.trim="form.name"
          type="text"
          class="form-control form-control-lg"
          placeholder="nome do especialista"
          maxlength="100"
          required
        />
      </div>
      <div class="form-group">
        <label for="expert-group"
          >Grupo animal
          <span class="required-mark" aria-hidden="true">*</span></label
        >
        <select
          id="expert-group"
          v-model="form.group"
          class="form-control form-control-lg"
          aria-describedby="expert-group-help"
          required
        >
          <option value="">-- seleciona o grupo --</option>
          <option
            v-for="group of animalGroups"
            :key="group.value"
            :value="group.value"
            >{{ group.label }}</option
          >
        </select>
        <small id="expert-group-help" class="form-text text-muted">
          O especialista fica associado a todos os animais deste grupo.
        </small>
      </div>
      <div class="form-row">
        <div class="form-group col-md-6">
          <label for="expert-degree">Grau académico</label>
          <input
            id="expert-degree"
            v-model.trim="form.degree"
            type="text"
            class="form-control form-control-lg"
            placeholder="ex.: Doutoramento em Biologia"
          />
        </div>
        <div class="form-group col-md-6">
          <label for="expert-institution">Instituição</label>
          <input
            id="expert-institution"
            v-model.trim="form.institution"
            type="text"
            class="form-control form-control-lg"
            placeholder="ex.: Universidade Aberta"
          />
        </div>
      </div>
      <div class="form-group">
        <label for="expert-description">Descrição</label>
        <textarea
          id="expert-description"
          v-model="form.description"
          class="form-control"
          rows="3"
          placeholder="breve nota biográfica"
        ></textarea>
      </div>
      <div class="custom-control custom-checkbox">
        <input
          id="expert-active"
          v-model="form.active"
          type="checkbox"
          class="custom-control-input"
        />
        <label class="custom-control-label" for="expert-active">Ativo</label>
      </div>
    </fieldset>

    <fieldset>
      <legend>Contacto</legend>
      <div class="form-row">
        <div class="form-group col-md-6">
          <label for="expert-email">Email</label>
          <input
            id="expert-email"
            v-model.trim="form.contact.email"
            type="email"
            class="form-control form-control-lg"
            placeholder="nome@exemplo.pt"
            autocomplete="email"
          />
        </div>
        <div class="form-group col-md-6">
          <label for="expert-phone">Telefone</label>
          <input
            id="expert-phone"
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
          <label for="expert-city">Cidade</label>
          <input
            id="expert-city"
            v-model.trim="form.location.city"
            type="text"
            class="form-control form-control-lg"
          />
        </div>
        <div class="form-group col-md-4">
          <label for="expert-district">Distrito</label>
          <input
            id="expert-district"
            v-model.trim="form.location.district"
            type="text"
            class="form-control form-control-lg"
          />
        </div>
        <div class="form-group col-md-4">
          <label for="expert-country">País</label>
          <input
            id="expert-country"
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
          <label for="expert-photo">Foto (URL)</label>
          <input
            id="expert-photo"
            v-model.trim="form.links.photo"
            type="url"
            class="form-control form-control-lg"
            placeholder="https://…/foto.jpg"
          />
        </div>
        <figure class="image-preview is-round col-md-3">
          <img
            v-if="form.links.photo && !photoError"
            :src="form.links.photo"
            alt="Foto do especialista"
            @error="photoError = true"
          />
          <span v-else class="preview-placeholder" aria-hidden="true">{{
            initial
          }}</span>
          <figcaption>Pré-visualização</figcaption>
        </figure>
      </div>
      <div class="form-row">
        <div class="form-group col-md-6">
          <label for="expert-website">Website</label>
          <input
            id="expert-website"
            v-model.trim="form.links.website"
            type="url"
            class="form-control form-control-lg"
            placeholder="https://www.exemplo.pt"
          />
        </div>
        <div class="form-group col-md-6">
          <label for="expert-orcid">ORCID</label>
          <input
            id="expert-orcid"
            v-model.trim="form.links.orcid"
            type="text"
            class="form-control form-control-lg"
            placeholder="0000-0000-0000-0000"
            pattern="\d{4}-\d{4}-\d{4}-\d{3}[\dX]"
            title="Formato: 0000-0000-0000-0000"
            aria-describedby="expert-orcid-help"
          />
          <small id="expert-orcid-help" class="form-text text-muted"
            >Identificador de investigador (16 dígitos).</small
          >
        </div>
      </div>
    </fieldset>

    <!-- "Animais do grupo": só leitura, calculado a partir do grupo escolhido -->
    <section
      v-if="showGroupAnimals"
      class="group-animals mb-4"
      aria-labelledby="group-animals-title"
      aria-live="polite"
    >
      <h2 id="group-animals-title">
        <template v-if="form.group"
          >Animais do grupo {{ groupLabel(form.group) }} ({{
            groupAnimals.length
          }})</template
        >
        <template v-else
          >Animais do grupo</template
        >
      </h2>
      <ul v-if="groupAnimals.length" class="group-animal-list">
        <li v-for="animal of groupAnimals" :key="animal._id">
          <figure>
            <img
              v-if="photoOf(animal)"
              :src="photoOf(animal)"
              class="animal-thumb"
              alt=""
            />
            <span v-else class="animal-thumb" aria-hidden="true">{{
              animal.name.charAt(0)
            }}</span>
            <figcaption>{{ animal.name }}</figcaption>
          </figure>
        </li>
      </ul>
      <p v-else class="text-muted mb-2">
        {{
          form.group
            ? "Ainda não há animais neste grupo."
            : "Seleciona um grupo animal."
        }}
      </p>
      <p class="note">
        Não há associação manual: todos os animais deste grupo ficam associados
        ao especialista. Ao mudar o grupo, a lista atualiza.
      </p>
    </section>

    <div class="form-actions">
      <button type="submit" class="btn btn-outline-success btn-lg mr-2">
        <i class="fas fa-save" aria-hidden="true"></i> {{ submitLabel }}
      </button>
      <router-link
        :to="{ name: 'listExperts' }"
        class="btn btn-outline-danger btn-lg"
      >
        <i class="fas fa-times" aria-hidden="true"></i> CANCELAR
      </router-link>
    </div>
  </form>
</template>

<script>
import { ANIMAL_GROUPS, groupLabel } from "@/utils/domain";
import { getLinkUrl } from "@/utils/animal-links";

function emptyExpert() {
  return {
    name: "",
    group: "",
    degree: "",
    institution: "",
    description: "",
    contact: { email: "", phone: "" },
    location: { city: "", district: "", country: "Portugal" },
    links: { photo: "", website: "", orcid: "" },
    active: true
  };
}

// Cópia do especialista completada com a estrutura que o formulário espera.
function toForm(expert) {
  const base = emptyExpert();
  if (!expert) return base;
  const copy = JSON.parse(JSON.stringify(expert));
  return {
    ...base,
    ...copy,
    contact: { ...base.contact, ...copy.contact },
    location: { ...base.location, ...copy.location },
    links: { ...base.links, ...copy.links }
  };
}

// Formulário de especialista, partilhado pelas vistas Adicionar e Editar.
// Emite "submit" com os dados do formulário quando este é válido.
export default {
  name: "ExpertForm",
  props: {
    expert: { type: Object, default: null },
    submitLabel: { type: String, default: "ADICIONAR" },
    // lista de animais, para a secção "Animais do grupo" (só na edição)
    animals: { type: Array, default: () => [] },
    showGroupAnimals: { type: Boolean, default: false }
  },
  data() {
    return {
      form: toForm(this.expert),
      animalGroups: ANIMAL_GROUPS,
      photoError: false
    };
  },
  computed: {
    initial() {
      return (this.form.name.charAt(0) || "?").toUpperCase();
    },
    groupAnimals() {
      return this.animals.filter(animal => animal.group === this.form.group);
    }
  },
  watch: {
    "form.links.photo"() {
      this.photoError = false;
    }
  },
  methods: {
    groupLabel,
    photoOf(animal) {
      return getLinkUrl(animal.links, "photo");
    },
    submit() {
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
  object-fit: cover;
  border: 1px solid #dee2e6;
  border-radius: 50%;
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
.group-animals {
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 0.375rem;
  padding: 1rem;
}
.group-animals h2 {
  font-size: 1rem;
  font-weight: 700;
  color: #2c3e50;
  text-transform: uppercase;
}
.group-animal-list {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  list-style: none;
  padding: 0;
  margin: 0.75rem 0;
}
.group-animal-list figure {
  margin: 0;
  text-align: center;
  width: 90px;
}
.animal-thumb {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  background: #e9ecef;
  color: #6c757d;
  font-weight: 700;
  font-size: 1.5rem;
}
.group-animal-list figcaption {
  font-size: 0.85rem;
  margin-top: 0.25rem;
}
.group-animals .note {
  color: #6c757d;
  font-size: 0.85rem;
  margin: 0;
}
@media (max-width: 767.98px) {
  .group-animal-list {
    flex-direction: column;
    gap: 0.5rem;
  }
  .group-animal-list figure {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: auto;
    text-align: left;
  }
  .animal-thumb {
    width: 40px;
    height: 40px;
    font-size: 1rem;
  }
  .form-actions .btn {
    display: block;
    width: 100%;
    margin: 0 0 0.5rem;
  }
}
</style>
