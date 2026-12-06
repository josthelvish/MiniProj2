<template>
  <b-container fluid>
    <NavBar></NavBar>
    <!-- conteúdo principal da página (semântica HTML5) -->
    <main>
      <router-view />
    </main>
  </b-container>
</template>
<script>
import NavBar from "@/components/NavBar.vue";
import { AUTH_INFO } from "@/store/auth/auth.constants";

export default {
  name: "app",
  components: {
    NavBar
  },
  created() {
    // ao arrancar, confirma que a sessão guardada no browser ainda é válida
    this.$store.dispatch(`auth/${AUTH_INFO}`);
  }
};
</script>
