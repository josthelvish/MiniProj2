<template>
  <fieldset class="associated-animals">
    <legend>{{ legend }}</legend>

    <ul v-if="selectedAnimals.length" class="chip-list" :aria-label="legend">
      <li v-for="animal of selectedAnimals" :key="animal._id" class="chip">
        <img
          v-if="photoOf(animal)"
          :src="photoOf(animal)"
          class="chip-thumb"
          alt=""
        />
        <span class="chip-name">{{ animal.name }}</span>
        <small class="chip-group">{{ groupLabel(animal.group) }}</small>
        <button
          type="button"
          class="chip-remove"
          :aria-label="`Remover ${animal.name}`"
          @click="remove(animal._id)"
        >
          &times;
        </button>
      </li>
    </ul>
    <p v-else class="text-muted">Ainda não há animais associados.</p>

    <div class="form-row align-items-end">
      <div class="form-group col-md-8 mb-1">
        <label :for="selectId">Associar animal</label>
        <select
          :id="selectId"
          v-model="selectedId"
          class="form-control form-control-lg"
          :disabled="!availableAnimals.length"
          :aria-describedby="`${selectId}-help`"
        >
          <option value="">-- seleciona um animal --</option>
          <optgroup
            v-for="group of availableByGroup"
            :key="group.value"
            :label="group.label"
          >
            <option
              v-for="animal of group.animals"
              :key="animal._id"
              :value="animal._id"
            >
              {{ animal.name }}
            </option>
          </optgroup>
        </select>
      </div>
      <div class="form-group col-md-4 mb-1">
        <button
          type="button"
          class="btn btn-outline-success btn-lg btn-block"
          :disabled="!selectedId"
          @click="add()"
        >
          <i class="fas fa-plus" aria-hidden="true"></i> ASSOCIAR
        </button>
      </div>
    </div>
    <small :id="`${selectId}-help`" class="form-text text-muted">
      Só são listados os animais ainda não associados: o mesmo animal não pode
      ser associado duas vezes.
    </small>
  </fieldset>
</template>

<script>
import { ANIMAL_GROUPS, groupLabel } from "@/utils/domain";
import { getLinkUrl } from "@/utils/animal-links";

// Componente "Animais associados" (protótipo UI 02).
// Usa v-model: "value" é a lista de _id dos animais associados; cada alteração
// emite "input" com a nova lista, sem repetições.
export default {
  name: "AssociatedAnimals",
  props: {
    value: { type: Array, default: () => [] },
    animals: { type: Array, default: () => [] },
    legend: { type: String, default: "Animais associados" }
  },
  data() {
    return {
      selectedId: "",
      selectId: `animal-select-${Math.random()
        .toString(36)
        .substring(2, 8)}`
    };
  },
  computed: {
    selectedAnimals() {
      return this.animals.filter(animal => this.value.includes(animal._id));
    },
    availableAnimals() {
      return this.animals.filter(animal => !this.value.includes(animal._id));
    },
    availableByGroup() {
      return ANIMAL_GROUPS.map(group => ({
        ...group,
        animals: this.availableAnimals.filter(
          animal => animal.group === group.value
        )
      })).filter(group => group.animals.length);
    }
  },
  methods: {
    groupLabel,
    photoOf(animal) {
      return getLinkUrl(animal.links, "photo");
    },
    add() {
      if (!this.selectedId || this.value.includes(this.selectedId)) return;
      this.$emit("input", [...this.value, this.selectedId]);
      this.selectedId = "";
    },
    remove(id) {
      this.$emit("input", this.value.filter(animalId => animalId !== id));
    }
  }
};
</script>

<style scoped>
.associated-animals {
  border-top: 1px solid #dee2e6;
  padding-top: 1rem;
  margin-bottom: 1.5rem;
}
.associated-animals legend {
  font-size: 1.15rem;
  font-weight: 700;
  color: #2c3e50;
  text-transform: uppercase;
  width: auto;
  padding-right: 0.75rem;
}
.chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  list-style: none;
  padding: 0;
  margin: 0 0 1rem;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: #1abc9c;
  color: #fff;
  border-radius: 2rem;
  padding: 0.25rem 0.35rem 0.25rem 0.75rem;
}
.chip-thumb {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: cover;
  margin-left: -0.5rem;
  background: #fff;
}
.chip-group {
  opacity: 0.85;
}
.chip-remove {
  border: 0;
  background: rgba(255, 255, 255, 0.25);
  color: #fff;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 50%;
  line-height: 1;
  font-size: 1.1rem;
  cursor: pointer;
}
.chip-remove:hover,
.chip-remove:focus {
  background: rgba(0, 0, 0, 0.25);
}
@media (max-width: 767.98px) {
  .chip-list {
    flex-direction: column;
  }
  .chip {
    border-radius: 0.375rem;
  }
  .chip-name {
    flex: 1;
  }
}
</style>
