<template>
  <section class="page-section">
    <b-container>
      <HeaderPage title="Adicionar Patrocinador" />
      <b-row>
        <b-col cols="12" lg="8" offset-lg="2">
          <SponsorForm submit-label="ADICIONAR" @submit="add" />
        </b-col>
      </b-row>
    </b-container>
  </section>
</template>

<script>
import HeaderPage from "@/components/HeaderPage.vue";
import SponsorForm from "@/components/SponsorForm.vue";
import { ADD_SPONSOR } from "@/store/sponsors/sponsor.constants";
import router from "@/router";
import { mapGetters } from "vuex";

export default {
  name: "AddSponsor",
  components: {
    HeaderPage,
    SponsorForm
  },
  computed: {
    ...mapGetters("sponsor", ["getMessage"])
  },
  methods: {
    add(payload) {
      this.$store.dispatch(`sponsor/${ADD_SPONSOR}`, payload).then(
        () => {
          this.$alert(this.getMessage, "Patrocinador adicionado!", "success");
          router.push({ name: "listSponsors" });
        },
        err => {
          this.$alert(`${err.message}`, "Erro", "error");
        }
      );
    }
  }
};
</script>
