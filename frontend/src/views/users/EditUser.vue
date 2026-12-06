<template>
  <section class="page-section">
     <b-container>
      <HeaderPage title="Editar Utilizador"/>
   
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
              <select id="sltType" class="form-control form-control-lg" v-model="user.type">
                <option value>-- SELECIONA TIPO --</option>
                <option value="admin">ADMINISTRADOR</option>
                <option value="user">UTILIZADOR NORMAL</option>
              </select>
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
                v-model="user.gamification.points"
                type="text"
                min="0"
                onmouseenter="(this.type='number')"
                onmouseleave="(this.type='text')"
                class="form-control form-control-lg"
                id="txtPoints"
                placeholder="escreve pontos"
                
              />
            </div>
              <div class="form-group">
              <input
                v-model="user.gamification.quiz"
                type="text"
                min="0"
                onmouseenter="(this.type='number')"
                onmouseleave="(this.type='text')"
                class="form-control form-control-lg"
                id="txtCountry"
                placeholder="escreve último nível de quiz completo"
                
              />
            </div>
            
            <div class="form-group">
              <input
                v-model="user.auth.username"
                type="text"
                class="form-control form-control-lg"
                id="txtEmail"
                placeholder="escreve username"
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
              :to="{name: 'listUsers'}"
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

// Estrutura mínima que o formulário espera (alguns documentos não têm todos os objetos).
function emptyUser() {
  return {
    location: { city: "", district: "", country: "" },
    gamification: { points: 0, quiz: null },
    auth: { username: "", password: "" }
  };
}

export default {
  name: "EditUser",
  components: {
    HeaderPage
  },
  data: () => {
    return {
      // valor inicial com os objetos aninhados, para o formulário poder ser desenhado
      user: emptyUser(),
      confirmPassword: ""
    };
  },
  computed: {
    ...mapGetters("user", ["getUsersById", "getMessage"])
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
            "Utilizador atualizado!",
            "success"
          );
          router.push({name: 'listUsers'});
        },
        err => {
          this.$alert(`${err.message}`, "Erro", "error");
        }
      );
    }
  },
  created() {
    const user = this.getUsersById(this.$route.params.userId);
    // ex.: página recarregada ou aberta pelo endereço, com a store vazia
    if (!user) {
      router.push({ name: "listUsers" });
      return;
    }
    // cópia, para a lista não mudar antes de gravar, completada com os objetos em falta
    const copy = JSON.parse(JSON.stringify(user));
    const base = emptyUser();
    copy.location = { ...base.location, ...copy.location };
    copy.gamification = { ...base.gamification, ...copy.gamification };
    copy.auth = { ...base.auth, ...copy.auth, password: "" };
    // o campo de data espera o formato AAAA-MM-DD
    if (copy.birth_date) copy.birth_date = copy.birth_date.substring(0, 10);
    this.user = copy;
  }
};
</script>
