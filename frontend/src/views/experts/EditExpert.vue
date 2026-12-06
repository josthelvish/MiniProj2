<template>
  <section class="page-section">
    <b-container>
      <HeaderPage title="Editar Especialista" />
      <b-row>
        <b-col cols="12" lg="8" offset-lg="2">
          <ExpertForm
            v-if="expert"
            :expert="expert"
            :animals="getAnimals"
            show-group-animals
            submit-label="ATUALIZAR"
            @submit="update"
          />
        </b-col>
      </b-row>
    </b-container>
  </section>
</template>

<script>
import HeaderPage from "@/components/HeaderPage.vue";
import ExpertForm from "@/components/ExpertForm.vue";
import { EDIT_EXPERT } from "@/store/experts/expert.constants";
import { FETCH_ANIMALS } from "@/store/animals/animal.constants";
import router from "@/router";
import { mapGetters } from "vuex";

export default {
  name: "EditExpert",
  components: {
    HeaderPage,
    ExpertForm
  },
  data() {
    return {
      expert: null
    };
  },
  computed: {
    ...mapGetters("expert", ["getExpertById", "getMessage"]),
    ...mapGetters("animal", ["getAnimals"])
  },
  methods: {
    update(payload) {
      this.$store.dispatch(`expert/${EDIT_EXPERT}`, payload).then(
        () => {
          this.$alert(this.getMessage, "Especialista atualizado!", "success");
          router.push({ name: "listExperts" });
        },
        err => {
          this.$alert(`${err.message}`, "Erro", "error");
        }
      );
    }
  },
  created() {
    const expert = this.getExpertById(this.$route.params.expertId);
    // ex.: página recarregada ou aberta pelo endereço, com a store vazia
    if (!expert) {
      router.push({ name: "listExperts" });
      return;
    }
    // os animais são necessários para a secção "Animais do grupo"
    const loadAnimals = this.getAnimals.length
      ? Promise.resolve()
      : this.$store.dispatch(`animal/${FETCH_ANIMALS}`);
    loadAnimals.then(
      () => {
        this.expert = expert;
      },
      err => {
        this.$alert(`${err.message}`, "Erro", "error");
      }
    );
  }
};
</script>
