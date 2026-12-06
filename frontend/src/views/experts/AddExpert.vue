<template>
  <section class="page-section">
    <b-container>
      <HeaderPage title="Adicionar Especialista" />
      <b-row>
        <b-col cols="12" lg="8" offset-lg="2">
          <ExpertForm submit-label="ADICIONAR" @submit="add" />
        </b-col>
      </b-row>
    </b-container>
  </section>
</template>

<script>
import HeaderPage from "@/components/HeaderPage.vue";
import ExpertForm from "@/components/ExpertForm.vue";
import { ADD_EXPERT } from "@/store/experts/expert.constants";
import router from "@/router";
import { mapGetters } from "vuex";

export default {
  name: "AddExpert",
  components: {
    HeaderPage,
    ExpertForm
  },
  computed: {
    ...mapGetters("expert", ["getMessage"])
  },
  methods: {
    add(payload) {
      this.$store.dispatch(`expert/${ADD_EXPERT}`, payload).then(
        () => {
          this.$alert(this.getMessage, "Especialista adicionado!", "success");
          router.push({ name: "listExperts" });
        },
        err => {
          this.$alert(`${err.message}`, "Erro", "error");
        }
      );
    }
  }
};
</script>
