<template>
  <div class="admin-page min-h-screen bg-dark-950 text-white">
    <!-- Login screen -->
    <div v-if="!isAuthenticated" class="flex items-center justify-center min-h-screen">
      <div class="w-full max-w-md p-8 rounded-3xl glass">
        <h1 class="font-display font-bold text-3xl text-white mb-2 text-center">Admin</h1>
        <p class="text-dark-400 text-center mb-8">Connectez-vous pour gérer le contenu</p>

        <form @submit.prevent="login">
          <div class="mb-4">
            <label class="block text-dark-400 text-sm mb-2">Mot de passe</label>
            <input
              v-model="password"
              type="password"
              autocomplete="current-password"
              placeholder="Entrez le mot de passe"
              class="w-full px-4 py-3 rounded-xl glass border border-white/10 bg-transparent text-white placeholder-dark-600 focus:border-primary-500/50 focus:outline-none focus:ring-1 focus:ring-primary-500/25"
              required
            />
          </div>
          <div v-if="loginError" class="text-red-400 text-sm mb-4">{{ loginError }}</div>
          <button
            type="submit"
            :disabled="loginLoading"
            class="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-500 text-white font-medium transition-colors duration-300 disabled:opacity-50"
          >
            {{ loginLoading ? 'Connexion...' : 'Se connecter' }}
          </button>
        </form>

        <div class="mt-6 text-center">
          <a href="/" class="text-dark-500 text-sm hover:text-primary-400 transition-colors">&larr; Retour au site</a>
        </div>
      </div>
    </div>

    <!-- Dashboard -->
    <div v-else>
      <!-- Sidebar -->
      <aside class="fixed top-0 left-0 h-screen w-64 bg-dark-900/50 border-r border-white/5 flex flex-col z-40">
        <!-- Logo area -->
        <div class="p-5 border-b border-white/5">
          <h1 class="font-display font-bold text-lg text-white">Admin</h1>
          <p class="text-dark-500 text-xs mt-0.5">Gestion du portfolio</p>
        </div>

        <!-- Nav -->
        <nav class="flex-1 p-3 overflow-y-auto">
          <!-- Group: the site -->
          <p class="px-3 pt-2 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-dark-600">Le site</p>
          <button
            v-for="item in navHome"
            :key="item.id"
            @click="activeTab = item.id"
            class="nav-item"
            :class="activeTab === item.id ? 'nav-item-active' : 'nav-item-default'"
          >
            <component :is="item.icon" :size="16" />
            {{ item.label }}
          </button>

          <!-- Group: data management -->
          <p class="px-3 pt-5 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-dark-600">Gestion des données</p>
          <button
            v-for="item in navData"
            :key="item.id"
            @click="activeTab = item.id"
            class="nav-item"
            :class="activeTab === item.id ? 'nav-item-active' : 'nav-item-default'"
          >
            <component :is="item.icon" :size="16" />
            {{ item.label }}
            <span class="ml-auto text-[10px] tabular-nums opacity-60">{{ item.count }}</span>
          </button>
        </nav>

        <!-- Sidebar footer -->
        <div class="p-3 border-t border-white/5 space-y-1">
          <button
            @click="toggleMaintenance"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all"
            :class="maintenanceMode ? 'bg-amber-500/10 text-amber-400' : 'text-dark-400 hover:bg-white/5'"
          >
            <span class="w-2 h-2 rounded-full shrink-0" :class="maintenanceMode ? 'bg-amber-400' : 'bg-emerald-400'" />
            {{ maintenanceMode ? 'Maintenance ON' : 'Site en ligne' }}
          </button>
          <a href="/" class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-dark-400 hover:bg-white/5 hover:text-dark-200 transition-all">
            <ExternalLink :size="16" />
            Voir le site
          </a>
        </div>
      </aside>

      <!-- Main content -->
      <div class="ml-64">
        <!-- Top bar -->
        <header class="sticky top-0 z-30 border-b border-white/5 px-6 py-3 flex items-center justify-between bg-dark-950/80 backdrop-blur-md">
          <h2 class="font-display font-semibold text-lg text-white">{{ currentTabLabel }}</h2>
          <div class="flex items-center gap-3">
            <button @click="showPasswordModal = true" class="text-dark-500 text-xs hover:text-dark-300 transition-colors">Mot de passe</button>
            <button @click="logout" class="px-3 py-1.5 rounded-lg text-xs text-dark-400 hover:bg-white/5 hover:text-white transition-all">Déconnexion</button>
          </div>
        </header>

        <!-- Content panels -->
        <main>
          <div class="max-w-4xl mx-auto px-6 py-8">

            <!-- ═══════ SITE : INTRO ═══════ -->
            <div v-if="activeTab === 'home-intro'" class="space-y-6">
              <div class="admin-card">
                <div class="admin-card-header">
                  <h3 class="admin-card-title">Le premier écran</h3>
                  <button @click="saveAboutAndContent" :disabled="saving" class="admin-btn-primary">{{ saving ? 'Enregistrement...' : 'Enregistrer' }}</button>
                </div>
                <div class="admin-card-body space-y-4">
                  <div class="grid grid-cols-2 gap-4">
                    <div><label class="admin-label">Nom</label><input v-model="aboutData.name" class="admin-input" /></div>
                    <div><label class="admin-label">Métier (titre de l'onglet)</label><input v-model="aboutData.title" placeholder="développeur web" class="admin-input" /></div>
                  </div>
                  <p class="text-dark-600 text-xs -mt-2">Le nom se lève derrière les montagnes ; il revient aussi dans le pied de page.</p>
                  <div>
                    <label class="admin-label">Texte d'introduction</label>
                    <textarea v-model="contentData.intro_text" rows="3" :placeholder="DEFAULT_INTRO" class="admin-input" />
                    <p class="text-dark-600 text-xs mt-1">Vide : le texte grisé ci-dessus. Il sert aussi de description pour les moteurs de recherche.</p>
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-3 px-1 py-2 text-dark-500 text-sm">
                <Info :size="16" class="shrink-0" />
                <span>Le sommaire liste les projets affichés, dans leur ordre : <button class="text-primary-400 hover:underline" @click="activeTab = 'data-projects'">Gestion → Projets</button>.</span>
              </div>
            </div>

            <!-- ═══════ SITE : PARCOURS ═══════ -->
            <div v-if="activeTab === 'home-career'" class="space-y-6">
              <div class="admin-card">
                <div class="admin-card-header">
                  <h3 class="admin-card-title">Présentation</h3>
                  <button @click="saveAbout" :disabled="saving" class="admin-btn-primary">{{ saving ? 'Enregistrement...' : 'Enregistrer' }}</button>
                </div>
                <div class="admin-card-body space-y-4">
                  <div><label class="admin-label">Texte</label><textarea v-model="aboutData.bio" rows="4" class="admin-input" /></div>
                  <p class="text-dark-600 text-xs -mt-2">En tête du parcours, au-dessus de la stack (les compétences, groupées par catégorie : <button class="text-primary-400 hover:underline" @click="activeTab = 'data-skills'">Gestion → Compétences</button>).</p>
                </div>
              </div>

              <div class="flex items-center justify-between">
                <h3 class="text-sm font-semibold text-dark-300">Formations et expériences ({{ experienceData.length }})</h3>
                <button @click="addExperience" class="admin-btn-primary">+ Ajouter</button>
              </div>
              <p class="text-dark-600 text-xs -mt-3">Sur le site, la plus récente en haut : classées par la première année de la période, puis par ordre (le plus grand d'abord). Une période qui finit par « Présent » ou par une année à venir est marquée en cours.</p>
              <div class="space-y-4">
                <div v-for="(exp, i) in experienceData" :key="exp.id || i" class="admin-card">
                  <div class="admin-card-body space-y-4">
                    <div class="grid grid-cols-3 gap-4">
                      <div><label class="admin-label">Poste ou diplôme</label><input v-model="exp.role" placeholder="Ex : Développeur Full-Stack" class="admin-input" /></div>
                      <div><label class="admin-label">Entreprise ou école</label><input v-model="exp.company" placeholder="Ex : Acme Inc." class="admin-input" /></div>
                      <div><label class="admin-label">Période</label><input v-model="exp.period" placeholder="Ex : 2022 - 2024" class="admin-input" /></div>
                    </div>
                    <div><label class="admin-label">Description</label><textarea v-model="exp.description" placeholder="Décrivez vos missions principales..." rows="3" class="admin-input" /></div>
                    <div class="grid grid-cols-2 gap-4">
                      <div><label class="admin-label">Ordre</label><input v-model.number="exp.sort_order" type="number" placeholder="0" class="admin-input" /></div>
                    </div>
                    <div class="flex justify-end gap-2 pt-1 border-t border-white/5">
                      <button @click="deleteExperience(exp, i)" class="admin-btn-danger mt-3">Supprimer</button>
                      <button @click="saveExperience(exp)" class="admin-btn-success mt-3">Enregistrer</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- ═══════ SITE : CONTACT ═══════ -->
            <div v-if="activeTab === 'home-contact'" class="space-y-6">
              <div class="admin-card">
                <div class="admin-card-header">
                  <h3 class="admin-card-title">Le dernier écran</h3>
                  <button @click="saveAboutAndContent" :disabled="saving" class="admin-btn-primary">{{ saving ? 'Enregistrement...' : 'Enregistrer' }}</button>
                </div>
                <div class="admin-card-body space-y-4">
                  <div>
                    <label class="admin-label">Grand titre</label>
                    <textarea v-model="contentData.contact_title" rows="2" :placeholder="DEFAULT_CONTACT_TITLE" class="admin-input" />
                    <p class="text-dark-600 text-xs mt-1">Une ligne ici, une ligne sur le site. Vide : le titre grisé ci-dessus.</p>
                  </div>
                  <div class="grid grid-cols-3 gap-4">
                    <div><label class="admin-label">Email</label><input v-model="aboutData.email" class="admin-input" /></div>
                    <div><label class="admin-label">GitHub URL</label><input v-model="aboutData.github" class="admin-input" /></div>
                    <div><label class="admin-label">LinkedIn URL</label><input v-model="aboutData.linkedin" class="admin-input" /></div>
                  </div>
                  <p class="text-dark-600 text-xs -mt-2">« Écrire un message » ouvre la messagerie avec cette adresse ; un lien vide n'est pas affiché. Les pages des projets finissent aussi sur ces liens.</p>
                </div>
              </div>
            </div>

            <!-- ═══════ DATA: COMPÉTENCES ═══════ -->
            <div v-if="activeTab === 'data-skills'">
              <div class="flex items-center justify-between mb-4">
                <p class="text-dark-500 text-sm">{{ skillsData.length }} compétence(s)</p>
                <button @click="addSkill" class="admin-btn-primary">+ Ajouter</button>
              </div>
              <div class="admin-card">
                <div v-for="(skill, i) in skillsData" :key="skill.id || i" class="border-b border-white/5 last:border-b-0">
                  <!-- Compact row -->
                  <div class="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/[0.02]" @click="toggleExpand('skill', i)">
                    <span class="text-dark-600 text-xs tabular-nums w-6">{{ i + 1 }}</span>
                    <span class="flex-1 text-sm text-white font-medium truncate">{{ skill.name || 'Nouvelle compétence' }}</span>
                    <span class="px-2 py-0.5 rounded text-[10px] font-medium uppercase tracking-wider" :class="skill.category === 'Frontend' ? 'bg-blue-500/10 text-blue-400' : skill.category === 'Backend' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'">{{ skill.category || '—' }}</span>
                    <component :is="expandedItem === `skill-${i}` ? ChevronUp : ChevronDown" :size="14" class="text-dark-600" />
                  </div>
                  <!-- Expanded form -->
                  <div v-if="expandedItem === `skill-${i}`" class="px-4 pb-4 space-y-3 bg-dark-900/30">
                    <div class="grid grid-cols-2 gap-3">
                      <div><label class="admin-label">Nom</label><input v-model="skill.name" placeholder="Ex : Vue.js" class="admin-input" /></div>
                      <div>
                        <label class="admin-label">Catégorie</label>
                        <select v-model="skill.category" class="admin-select">
                          <option value="Frontend">Frontend</option>
                          <option value="Backend">Backend</option>
                          <option value="DevOps">DevOps</option>
                        </select>
                      </div>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                      <div><label class="admin-label">Ordre</label><input v-model.number="skill.sort_order" type="number" placeholder="0" class="admin-input" /></div>
                    </div>
                    <p class="text-dark-600 text-xs">Sur le site, les compétences sont groupées par catégorie, dans l'ordre (le plus petit d'abord) ; la stack d'un projet aussi.</p>
                    <div class="flex justify-end gap-2">
                      <button @click="deleteSkill(skill, i)" class="admin-btn-danger">Supprimer</button>
                      <button @click="saveSkill(skill)" class="admin-btn-success">Enregistrer</button>
                    </div>
                  </div>
                </div>
                <div v-if="!skillsData.length" class="px-4 py-8 text-center text-dark-600 text-sm">Aucune compétence. Cliquez sur « + Ajouter » pour commencer.</div>
              </div>
            </div>

            <!-- ═══════ DATA: PROJETS ═══════ -->
            <div v-if="activeTab === 'data-projects'">
              <div class="flex items-center justify-between mb-4">
                <p class="text-dark-500 text-sm">{{ projectsData.length }} projet(s)</p>
                <button @click="addProject" class="admin-btn-primary">+ Ajouter</button>
              </div>
              <div class="admin-card">
                <div v-for="(project, i) in projectsData" :key="project.id || i" class="border-b border-white/5 last:border-b-0">
                  <!-- Compact row -->
                  <div class="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-white/[0.02]" @click="toggleExpand('project', i)">
                    <div v-if="project.image" class="w-10 h-10 rounded-lg overflow-hidden bg-dark-800 shrink-0"><img :src="project.image" class="w-full h-full object-cover" /></div>
                    <div v-else class="w-10 h-10 rounded-lg bg-dark-800 shrink-0 flex items-center justify-center text-dark-600 text-xs">{{ i + 1 }}</div>
                    <div class="flex-1 min-w-0">
                      <p class="text-sm text-white font-medium truncate">{{ project.title || 'Nouveau projet' }}</p>
                      <p class="text-xs text-dark-500 truncate">{{ projectSkillNames(project) || 'Aucune technologie' }}</p>
                    </div>
                    <span v-if="project.featured" class="px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-400 text-[10px] font-medium">Affiché</span>
                    <span v-else class="px-2 py-0.5 rounded-full bg-white/5 text-dark-500 text-[10px] font-medium">Masqué</span>
                    <component :is="expandedItem === `project-${i}` ? ChevronUp : ChevronDown" :size="14" class="text-dark-600" />
                  </div>
                  <!-- Expanded form -->
                  <div v-if="expandedItem === `project-${i}`" class="px-4 pb-4 space-y-3 bg-dark-900/30">
                    <div class="grid grid-cols-2 gap-3">
                      <div><label class="admin-label">Titre</label><input v-model="project.title" placeholder="Ex : Mon application" class="admin-input" /></div>
                      <div><label class="admin-label">Slug</label><input v-model="project.slug" placeholder="Ex : mon-application" class="admin-input" /></div>
                    </div>
                    <div class="grid grid-cols-3 gap-3">
                      <div><label class="admin-label">Sorte de projet</label><input v-model="project.kind" placeholder="Ex : Application web" class="admin-input" /></div>
                      <div><label class="admin-label">Année</label><input v-model="project.year" placeholder="Ex : 2026" class="admin-input" /></div>
                      <div><label class="admin-label">Ordre</label><input v-model.number="project.sort_order" type="number" placeholder="0" class="admin-input" /></div>
                    </div>
                    <div><label class="admin-label">Accroche</label><input v-model="project.tagline" placeholder="Une phrase sous le titre" class="admin-input" /></div>
                    <div><label class="admin-label">Description</label><textarea v-model="project.description" rows="3" class="admin-input" /></div>
                    <div>
                      <label class="admin-label">Récit (page du projet)</label>
                      <textarea v-model="project.content" rows="10" placeholder="Paragraphes séparés par une ligne vide.&#10;## Un intertitre&#10;- un point de liste" class="admin-input font-mono text-xs" />
                      <p class="text-dark-600 text-xs mt-1">Paragraphes séparés par une ligne vide ; « ## » en début de ligne pour un intertitre, « - » pour une liste. Vide : la page du projet n'a pas de récit.</p>
                    </div>
                    <div class="grid grid-cols-2 gap-3">
                      <div><label class="admin-label">GitHub</label><input v-model="project.github" placeholder="https://github.com/..." class="admin-input" /></div>
                      <div><label class="admin-label">Démo</label><input v-model="project.demo" placeholder="https://..." class="admin-input" /></div>
                    </div>
                    <!-- Technologies (= skills multi-select) -->
                    <div>
                      <label class="admin-label">Technologies</label>
                      <div class="flex flex-wrap gap-2 p-3 rounded-lg border border-white/10 bg-dark-900 max-h-40 overflow-y-auto">
                        <label
                          v-for="skill in skillsData"
                          :key="skill.id"
                          class="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs cursor-pointer select-none transition-all"
                          :class="(project.skill_ids || []).includes(skill.id) ? 'bg-primary-500/20 text-primary-300 border border-primary-500/30' : 'bg-white/5 text-dark-400 border border-transparent hover:bg-white/10'"
                        >
                          <input
                            type="checkbox"
                            :checked="(project.skill_ids || []).includes(skill.id)"
                            class="hidden"
                            @change="toggleProjectSkill(project, skill.id)"
                          />
                          {{ skill.name }}
                        </label>
                        <p v-if="!skillsData.length" class="text-dark-600 text-xs">Ajoutez d'abord des compétences dans Gestion → Compétences.</p>
                      </div>
                    </div>

                    <!-- Main image upload -->
                    <div>
                      <label class="admin-label">Image principale <span class="normal-case font-normal text-dark-600">(convertie en WebP à l'envoi)</span></label>
                      <div class="flex items-center gap-3">
                        <div v-if="project.image" class="w-20 h-14 rounded-lg overflow-hidden bg-dark-800 shrink-0">
                          <img :src="project.image" class="w-full h-full object-cover" />
                        </div>
                        <div class="flex-1 flex items-center gap-2">
                          <label class="flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 bg-dark-900 text-sm text-dark-300 hover:bg-dark-800 cursor-pointer transition-all">
                            <Upload :size="14" />
                            <span>{{ uploading ? 'Envoi...' : 'Uploader' }}</span>
                            <input type="file" accept="image/*" class="hidden" @change="(e: any) => uploadProjectImage(e, project)" :disabled="uploading" />
                          </label>
                          <input v-model="project.image" placeholder="ou URL directe..." class="admin-input flex-1" />
                        </div>
                      </div>
                    </div>

                    <!-- Gallery images -->
                    <div>
                      <label class="admin-label">Images supplémentaires (galerie)</label>
                      <div class="space-y-2">
                        <div v-for="(img, imgIdx) in (project.images || [])" :key="img.id || imgIdx" class="flex items-center gap-2">
                          <div class="w-16 h-11 rounded-lg overflow-hidden bg-dark-800 shrink-0">
                            <img :src="img.url" class="w-full h-full object-cover" />
                          </div>
                          <input v-model="img.caption" placeholder="Légende (optionnel, enregistrée avec le projet)" class="admin-input flex-1 text-xs" />
                          <button @click="removeGalleryImage(project, img, imgIdx)" class="text-red-400 hover:text-red-300 text-xs px-2 py-1">✕</button>
                        </div>
                        <label class="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-white/10 bg-dark-900/50 text-sm text-dark-400 hover:bg-dark-800 cursor-pointer transition-all w-fit">
                          <Upload :size="14" />
                          <span>{{ uploading ? 'Envoi...' : 'Ajouter une image' }}</span>
                          <input type="file" accept="image/*" class="hidden" @change="(e: any) => uploadGalleryImage(e, project)" :disabled="uploading" />
                        </label>
                      </div>
                    </div>

                    <div class="flex items-center justify-between pt-1">
                      <label class="flex items-center gap-2 text-sm text-dark-400 cursor-pointer select-none">
                        <input type="checkbox" v-model="project.featured" class="accent-primary-500 w-4 h-4 rounded" />
                        Affiché sur le site
                      </label>
                      <a v-if="project.id && project.featured && project.slug" :href="`/projets/${project.slug}`" target="_blank" rel="noopener" class="text-xs text-primary-400 hover:underline">Voir sa page ↗</a>
                      <div class="flex gap-2">
                        <button @click="deleteProject(project, i)" class="admin-btn-danger">Supprimer</button>
                        <button @click="saveProject(project)" class="admin-btn-success">Enregistrer</button>
                      </div>
                    </div>
                  </div>
                </div>
                <div v-if="!projectsData.length" class="px-4 py-8 text-center text-dark-600 text-sm">Aucun projet. Cliquez sur « + Ajouter » pour commencer.</div>
              </div>
            </div>

          </div>
        </main>
      </div>

      <!-- Toast -->
      <Transition name="toast">
        <div v-if="toast" class="fixed bottom-6 right-6 px-5 py-3 rounded-xl text-sm font-medium shadow-lg z-50 flex items-center gap-2"
          :class="toast.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'">
          <svg v-if="toast.type === 'success'" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5"/></svg>
          <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"/></svg>
          {{ toast.message }}
        </div>
      </Transition>

      <!-- Password change modal -->
      <Transition name="modal">
        <div v-if="showPasswordModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" @click.self="showPasswordModal = false">
          <div class="w-full max-w-sm admin-card">
            <div class="admin-card-header"><h3 class="admin-card-title">Changer le mot de passe</h3></div>
            <div class="admin-card-body space-y-4">
              <div>
                <label class="admin-label">Mot de passe actuel</label>
                <input v-model="currentPassword" type="password" autocomplete="current-password" class="admin-input" />
              </div>
              <div>
                <label class="admin-label">Nouveau mot de passe</label>
                <input v-model="newPassword" type="password" autocomplete="new-password" placeholder="12 caractères minimum" class="admin-input" />
              </div>
              <div class="flex gap-2 pt-2">
                <button @click="changePassword" class="flex-1 admin-btn-primary">Confirmer</button>
                <button @click="showPasswordModal = false" class="flex-1 px-4 py-2 rounded-lg border border-white/10 text-sm text-dark-300 hover:bg-white/5 transition-all">Annuler</button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Sparkles, Mail, Layers, Briefcase, FolderKanban, ExternalLink, Info, ChevronDown, ChevronUp, Upload } from 'lucide-vue-next'
// the back office keeps its own theme (Tailwind); the public site has its own (night.css, in layouts/default.vue)
import '~/assets/css/admin.css'

definePageMeta({ layout: false })

const config = useRuntimeConfig()
const apiUrl = config.public.apiUrl || 'http://localhost:11501'

const isAuthenticated = ref(false)
const token = ref('')
const password = ref('')
const loginError = ref('')
const loginLoading = ref(false)
const saving = ref(false)
const activeTab = ref('home-intro')
const showPasswordModal = ref(false)
const currentPassword = ref('')
const newPassword = ref('')
const toast = ref<{ message: string; type: string } | null>(null)
const maintenanceMode = ref(false)
const maintenanceMessage = ref('Site en maintenance. Revenez bientôt.')
const expandedItem = ref<string | null>(null)
const uploading = ref(false)

function toggleExpand(type: string, index: number) {
  const key = `${type}-${index}`
  expandedItem.value = expandedItem.value === key ? null : key
}

// Navigation
// the site's texts: the first screen, the career, the last screen (the projects are under « Gestion »)
const navHome = [
  { id: 'home-intro', label: 'Intro', icon: Sparkles },
  { id: 'home-career', label: 'Parcours', icon: Briefcase },
  { id: 'home-contact', label: 'Contact', icon: Mail },
]
// the texts shown when the field is empty (utils/portfolio.ts, as on the site)
const DEFAULT_INTRO = DEFAULT_TEXTS.intro_text
const DEFAULT_CONTACT_TITLE = DEFAULT_TEXTS.contact_title

const navData = computed(() => [
  { id: 'data-skills', label: 'Compétences', icon: Layers, count: skillsData.value.length },
  { id: 'data-projects', label: 'Projets', icon: FolderKanban, count: projectsData.value.length },
])

const currentTabLabel = computed(() => {
  const all = [...navHome, ...navData.value]
  const found = all.find(t => t.id === activeTab.value)
  if (!found) return ''
  const prefix = activeTab.value.startsWith('home-') ? 'Le site → ' : 'Gestion → '
  return prefix + found.label
})

// Data
const aboutData = ref<any>({})
const skillsData = ref<any[]>([])
const experienceData = ref<any[]>([])
const projectsData = ref<any[]>([])
const contentData = ref<Record<string, string>>({})

async function loadSettings() {
  try {
    const data = await apiFetch('/api/admin/settings')
    maintenanceMode.value = !!data.maintenance_mode
    maintenanceMessage.value = data.maintenance_message || 'Site en maintenance. Revenez bientôt.'
  } catch {}
}

async function toggleMaintenance() {
  const newState = !maintenanceMode.value
  try {
    await apiFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ maintenance_mode: newState, maintenance_message: maintenanceMessage.value }),
    })
    maintenanceMode.value = newState
    showToast(newState ? 'Mode maintenance activé' : 'Site remis en ligne')
  } catch (e: any) {
    showToast(e.message, 'error')
  }
}

function showToast(message: string, type = 'success') {
  toast.value = { message, type }
  setTimeout(() => { toast.value = null }, 3000)
}

function authHeaders() {
  return { Authorization: `Bearer ${token.value}`, 'Content-Type': 'application/json' }
}

async function apiFetch(path: string, opts: any = {}) {
  const res = await fetch(`${apiUrl}${path}`, {
    ...opts,
    headers: { ...authHeaders(), ...opts.headers },
  })
  if (res.status === 401) {
    endSession('Session expirée, reconnectez-vous.')
    throw new Error('Session expirée')
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || `HTTP ${res.status}`)
  }
  return res.json()
}

// Auth
async function login() {
  loginLoading.value = true
  loginError.value = ''
  try {
    const data = await fetch(`${apiUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: password.value }),
    }).then(r => r.json())

    if (data.token) {
      token.value = data.token
      password.value = ''
      isAuthenticated.value = true
      localStorage.setItem('admin_token', data.token)
      await loadAllData()
      await loadSettings()
    } else {
      loginError.value = data.error || 'Erreur de connexion'
    }
  } catch {
    loginError.value = 'Erreur réseau'
  }
  loginLoading.value = false
}

// back to the login screen (logout, or a session the API no longer knows)
function endSession(message = '') {
  isAuthenticated.value = false
  token.value = ''
  localStorage.removeItem('admin_token')
  loginError.value = message
}

function logout() {
  // the API forgets the session; the screen does not wait for it
  if (token.value) fetch(`${apiUrl}/api/admin/logout`, { method: 'POST', headers: authHeaders() }).catch(() => {})
  endSession()
}

async function changePassword() {
  try {
    await apiFetch('/api/admin/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword: currentPassword.value, newPassword: newPassword.value }),
    })
    showPasswordModal.value = false
    currentPassword.value = ''
    newPassword.value = ''
    showToast('Mot de passe changé, les autres sessions sont déconnectées')
  } catch (e: any) {
    showToast(e.message, 'error')
  }
}

// Data loading
async function loadAllData() {
  try {
    const [about, skills, experience, projects, content] = await Promise.all([
      apiFetch('/api/admin/about'),
      apiFetch('/api/admin/skills'),
      apiFetch('/api/admin/experience'),
      apiFetch('/api/admin/projects'),
      apiFetch('/api/admin/content'),
    ])
    aboutData.value = about || {}
    skillsData.value = skills || []
    experienceData.value = experience || []
    projectsData.value = (projects || []).map((p: any) => ({ ...p }))
    contentData.value = content || {}
  } catch (e: any) {
    showToast('Erreur de chargement: ' + e.message, 'error')
  }
}

// Site content
async function saveContent() {
  saving.value = true
  try {
    await apiFetch('/api/admin/content', {
      method: 'PUT',
      body: JSON.stringify(contentData.value),
    })
    showToast('Contenu enregistré')
  } catch (e: any) {
    showToast(e.message, 'error')
  }
  saving.value = false
}

// About
async function saveAbout() {
  saving.value = true
  try {
    await apiFetch('/api/admin/about', {
      method: 'PUT',
      body: JSON.stringify(aboutData.value),
    })
    showToast('À propos enregistré')
  } catch (e: any) {
    showToast(e.message, 'error')
  }
  saving.value = false
}

// the screens whose fields come from both tables (the name and the intro, the contact's title and links)
async function saveAboutAndContent() {
  saving.value = true
  try {
    await apiFetch('/api/admin/about', { method: 'PUT', body: JSON.stringify(aboutData.value) })
    await apiFetch('/api/admin/content', { method: 'PUT', body: JSON.stringify(contentData.value) })
    showToast('Enregistré')
  } catch (e: any) {
    showToast(e.message, 'error')
  }
  saving.value = false
}

// Skills
function addSkill() {
  skillsData.value.push({ name: '', category: 'Frontend', level: 50, description: '', sort_order: skillsData.value.length })
  expandedItem.value = `skill-${skillsData.value.length - 1}`
}

async function saveSkill(skill: any) {
  try {
    if (skill.id) {
      await apiFetch(`/api/admin/skills/${skill.id}`, { method: 'PUT', body: JSON.stringify(skill) })
    } else {
      const data = await apiFetch('/api/admin/skills', { method: 'POST', body: JSON.stringify(skill) })
      skill.id = data.id
    }
    showToast('Compétence enregistrée')
  } catch (e: any) {
    showToast(e.message, 'error')
  }
}

async function deleteSkill(skill: any, index: number) {
  if (skill.id) {
    try {
      await apiFetch(`/api/admin/skills/${skill.id}`, { method: 'DELETE' })
    } catch (e: any) {
      showToast(e.message, 'error')
      return
    }
  }
  skillsData.value.splice(index, 1)
  showToast('Compétence supprimée')
}

// Experience
function addExperience() {
  experienceData.value.push({ role: '', company: '', period: '', description: '', sort_order: experienceData.value.length })
}

async function saveExperience(exp: any) {
  try {
    if (exp.id) {
      await apiFetch(`/api/admin/experience/${exp.id}`, { method: 'PUT', body: JSON.stringify(exp) })
    } else {
      const data = await apiFetch('/api/admin/experience', { method: 'POST', body: JSON.stringify(exp) })
      exp.id = data.id
    }
    showToast('Expérience enregistrée')
  } catch (e: any) {
    showToast(e.message, 'error')
  }
}

async function deleteExperience(exp: any, index: number) {
  if (exp.id) {
    try {
      await apiFetch(`/api/admin/experience/${exp.id}`, { method: 'DELETE' })
    } catch (e: any) {
      showToast(e.message, 'error')
      return
    }
  }
  experienceData.value.splice(index, 1)
  showToast('Expérience supprimée')
}

// Projects
function addProject() {
  projectsData.value.push({
    title: '', slug: '', description: '', kind: '', tagline: '', year: '', content: '',
    image: '', github: '', demo: '', featured: false, sort_order: projectsData.value.length,
    skill_ids: [], images: [],
  })
  expandedItem.value = `project-${projectsData.value.length - 1}`
}

function toggleProjectSkill(project: any, skillId: number) {
  if (!project.skill_ids) project.skill_ids = []
  const idx = project.skill_ids.indexOf(skillId)
  if (idx >= 0) project.skill_ids.splice(idx, 1)
  else project.skill_ids.push(skillId)
}

function projectSkillNames(project: any): string {
  if (!project.skill_ids?.length) return ''
  return skillsData.value
    .filter((s: any) => project.skill_ids.includes(s.id))
    .map((s: any) => s.name)
    .join(', ')
}

// Screenshots are converted to WebP in the browser before upload (a 2 MB PNG screenshot often ends up ten times
// lighter), and scaled down to 2400 pixels wide at most: the site's panes never show more, even on a high-density
// screen. A GIF, an SVG or a WebP is sent as it is, as is an image that the conversion would make bigger.
async function prepareImage(file: File): Promise<File> {
  if (!/^image\/(png|jpeg)$/.test(file.type)) return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 2400 / bitmap.width)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.86))
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return file
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' })
  } catch {
    return file
  }
}

// sends an image (converted to WebP first); the API answers with its url
async function uploadFile(file: File) {
  const formData = new FormData()
  formData.append('file', await prepareImage(file))
  const res = await fetch(`${apiUrl}/api/admin/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token.value}` },
    body: formData,
  })
  if (res.status === 401) {
    endSession('Session expirée, reconnectez-vous.')
    throw new Error('Session expirée')
  }
  return res.json()
}

async function uploadProjectImage(event: Event, project: any) {
  const input = event.target as HTMLInputElement
  if (!input.files?.length) return
  uploading.value = true
  try {
    const data = await uploadFile(input.files[0])
    if (data.url) {
      project.image = `${apiUrl}${data.url}`
      showToast('Image uploadée')
    } else {
      showToast(data.error || 'Erreur upload', 'error')
    }
  } catch (e: any) {
    showToast(e.message, 'error')
  }
  uploading.value = false
  input.value = ''
}

async function uploadGalleryImage(event: Event, project: any) {
  const input = event.target as HTMLInputElement
  if (!input.files?.length) return
  uploading.value = true
  try {
    const data = await uploadFile(input.files[0])
    if (data.url) {
      const url = `${apiUrl}${data.url}`
      if (!project.images) project.images = []
      // If project is already saved, persist to DB immediately
      if (project.id) {
        const imgData = await apiFetch(`/api/admin/projects/${project.id}/images`, {
          method: 'POST',
          body: JSON.stringify({ url, caption: '' }),
        })
        project.images.push({ id: imgData.id, url, caption: '', sort_order: project.images.length })
      } else {
        project.images.push({ url, caption: '', sort_order: project.images.length })
      }
      showToast('Image ajoutée')
    } else {
      showToast(data.error || 'Erreur upload', 'error')
    }
  } catch (e: any) {
    showToast(e.message, 'error')
  }
  uploading.value = false
  input.value = ''
}

async function removeGalleryImage(project: any, img: any, index: number) {
  if (project.id && img.id) {
    try {
      await apiFetch(`/api/admin/projects/${project.id}/images/${img.id}`, { method: 'DELETE' })
    } catch (e: any) {
      showToast(e.message, 'error')
      return
    }
  }
  project.images.splice(index, 1)
  showToast('Image supprimée')
}

async function saveProject(project: any) {
  const payload = { ...project }
  delete payload.images
  try {
    if (project.id) {
      await apiFetch(`/api/admin/projects/${project.id}`, { method: 'PUT', body: JSON.stringify(payload) })
      // the gallery captions (an image added to a project already saved is saved at once, without a caption)
      for (const img of project.images || []) {
        if (img.id) {
          await apiFetch(`/api/admin/projects/${project.id}/images/${img.id}`, { method: 'PUT', body: JSON.stringify({ caption: img.caption || '' }) })
        }
      }
    } else {
      const data = await apiFetch('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) })
      project.id = data.id
      // Save pending gallery images
      if (project.images?.length) {
        for (const img of project.images) {
          const imgData = await apiFetch(`/api/admin/projects/${project.id}/images`, {
            method: 'POST',
            body: JSON.stringify({ url: img.url, caption: img.caption || '' }),
          })
          img.id = imgData.id
        }
      }
    }
    showToast('Projet enregistré')
  } catch (e: any) {
    showToast(e.message, 'error')
  }
}

async function deleteProject(project: any, index: number) {
  if (project.id) {
    try {
      await apiFetch(`/api/admin/projects/${project.id}`, { method: 'DELETE' })
    } catch (e: any) {
      showToast(e.message, 'error')
      return
    }
  }
  projectsData.value.splice(index, 1)
  showToast('Projet supprimé')
}

// Auto-login from saved token
onMounted(async () => {
  const saved = localStorage.getItem('admin_token')
  if (saved) {
    token.value = saved
    try {
      await apiFetch('/api/admin/about')
      isAuthenticated.value = true
      await loadAllData()
      await loadSettings()
    } catch {
      localStorage.removeItem('admin_token')
    }
  }
})
</script>

<style scoped>
@reference "~/assets/css/admin.css";
/* ─── Inputs ──────────────────────────────── */
.admin-input {
  @apply w-full px-3 py-2.5 rounded-lg border border-white/10 bg-dark-900 text-white text-sm placeholder-dark-600 focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all;
}

.admin-select {
  @apply w-full px-3 py-2.5 rounded-lg border border-white/10 bg-dark-900 text-white text-sm focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all appearance-none;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}

.admin-select option {
  background-color: #1a1a2e;
  color: #fff;
  padding: 8px;
}

/* ─── Labels ──────────────────────────────── */
.admin-label {
  @apply block text-dark-400 text-xs font-medium mb-1.5 uppercase tracking-wider;
}

/* ─── Cards ───────────────────────────────── */
.admin-card {
  @apply rounded-xl border border-white/5 bg-dark-900/50 overflow-hidden;
}
.admin-card-header {
  @apply px-5 py-3.5 border-b border-white/5 flex items-center justify-between bg-dark-900/30;
}
.admin-card-title {
  @apply text-sm font-semibold text-dark-200;
}
.admin-card-body {
  @apply px-5 py-5;
}

/* ─── Nav items ───────────────────────────── */
.nav-item {
  @apply w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all;
}
.nav-item-active {
  @apply bg-primary-500/10 text-primary-400;
}
.nav-item-default {
  @apply text-dark-400 hover:bg-white/5 hover:text-dark-200;
}

/* ─── Buttons ─────────────────────────────── */
.admin-btn-primary {
  @apply px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-all disabled:opacity-50 shadow-sm shadow-primary-600/20;
}
.admin-btn-success {
  @apply px-4 py-2 rounded-lg bg-emerald-600/20 text-emerald-400 text-sm font-medium hover:bg-emerald-600/30 border border-emerald-500/10 transition-all;
}
.admin-btn-danger {
  @apply px-4 py-2 rounded-lg bg-red-600/10 text-red-400 text-sm font-medium hover:bg-red-600/20 border border-red-500/10 transition-all;
}

/* ─── Transitions ─────────────────────────── */
.toast-enter-active {
  transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.toast-leave-active {
  transition: all 0.2s ease-in;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(16px) scale(0.95);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.modal-enter-active {
  transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.modal-leave-active {
  transition: all 0.2s ease-in;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .admin-card,
.modal-leave-to .admin-card {
  transform: scale(0.95) translateY(10px);
}
</style>

<style>
/* Classic cursor on admin page */
.admin-page,
.admin-page * {
  cursor: auto !important;
}
.admin-page a,
.admin-page button,
.admin-page select,
.admin-page label[for],
.admin-page input[type="checkbox"] {
  cursor: pointer !important;
}
.admin-page input,
.admin-page textarea {
  cursor: text !important;
}
</style>
