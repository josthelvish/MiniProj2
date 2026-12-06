<template>
  <section class="page-section">
     <b-container>
      <HeaderPage title="Editar perfil"/>
   
      <!--FORM-->
      <b-row>
        <b-col cols="2"></b-col>
        <b-col cols="8">
          <form @submit.prevent="update">
            <div class="form-group">
              <input
                v-model="user.name"
                type="text"
                class="form-control form-control-lg"
                id="txtName"
                placeholder="escreve nome"
                required
              />
            </div>
            <div class="form-group">
            <input
              v-model="user.birth_date"
              type="date"
              onmouseenter="(this.type='date')"
              onmouseleave="(this.type='text')"
              class="form-control form-control-lg"
              id="txtBirthDate"
              placeholder="escreve data de nascimento"
              required
            />
            </div>
            <div class="form-group">
              <textarea
                id="txtDescription"
                class="form-control form-control-lg"
                placeholder="escreve descrição"
                cols="30"
                rows="10"
                v-model="user.description"
                required
              ></textarea>
            </div>
            <div class="form-group">
              <input
                v-model="user.location.city"
                type="text"
                class="form-control form-control-lg"
                id="txtCity"
                placeholder="escreve cidade"
                required
              />
            </div>
            <div class="form-group">
              <input
                v-model="user.location.country"
                type="text"
                class="form-control form-control-lg"
                id="txtCountry"
                placeholder="escreve país"
                required
              />
            </div>
            
            <div class="form-group">
              <input
                v-model="user.auth.password"
                type="password"
                class="form-control form-control-lg"
                id="txtPassword"
                placeholder="nova password (deixa vazio para manter a atual)"
                autocomplete="new-password"
              />
            </div>
            <div class="form-group">
              <input
                v-model="confirmPassword"
                type="password"
                class="form-control form-control-lg"
                id="txtConfirmPassword"
                placeholder="confirma a nova password"
                autocomplete="new-password"
              />
            </div>
            <button type="submit" class="btn btn-outline-success btn-lg mr-2">
              <i class="fas fa-edit"></i> ATUALIZAR</button>
            <router-link
              :to="{name: 'profile'}"
              tag="button"
              class="btn btn-outline-danger btn-lg"
            ><i class="fas fa-window-close"></i> CANCELAR</router-link>
          </form>
        </b-col>
        <b-col cols="2"></b-col>
      </b-row>
     </b-container>
  </section>
</template>

<script>
import { EDIT_USER } from "@/store/users/user.constants";
import HeaderPage from "@/components/HeaderPage.vue"
import router from "@/router";
import { mapGetters } from "vuex";

export default {
  name: "EditUser",
  components: {
    HeaderPage
  },
  data: () => {
    return {
      user: {},
      confirmPassword: ""
    };
  },
  computed: {
    ...mapGetters("auth", ["getProfile"])
  },
  methods: {
    update() {
      // a password é opcional: vazia mantém a atual; preenchida tem de ser confirmada
      const password = this.user.auth.password || "";
      if (password !== this.confirmPassword) {
        this.$alert(
          "As passwords não coincidem.",
          "Erro de validação do formulário",
          "error"
        );
        return;
      }
      this.$store.dispatch(`user/${EDIT_USER}`, this.user).then(
        () => {
          // não deixar a password escrita em memória depois de gravar
          this.user.auth.password = "";
          this.confirmPassword = "";
          this.$alert(
            this.getMessage,
            "Perfil atualizado!",
            "success"
          );
          router.push({name: 'profile'});
        },
        err => {
          this.$alert(`${err.message}`, "Erro", "error");
        }
      );
    }
  },
  created() {
    this.user = this.getProfile;
  }
};
</script>
