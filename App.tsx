import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';
type Filtre = 'toutes' | 'en_attente';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const BUDGET_INITIAL = 200;
const CATEGORIES: Categorie[] = ['Cours', 'Transport', 'Vie'];

const DEPENSES_INITIALES: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

function validerMontant(
  saisie: string
): { ok: true; valeur: number } | { ok: false; message: string } {
  const propre = saisie.trim().replace(',', '.');
  if (!propre) {
    return { ok: false, message: 'Le montant est obligatoire.' };
  }
  if (!/^\d+(\.\d+)?$/.test(propre)) {
    return { ok: false, message: 'Saisissez un nombre positif valide.' };
  }
  const parties = propre.split('.');
  if (parties[1] && parties[1].length > 2) {
    return { ok: false, message: 'Maximum 2 chiffres après la virgule.' };
  }
  const valeur = Number(propre);
  if (!Number.isFinite(valeur) || valeur <= 0) {
    return { ok: false, message: 'Le montant doit être supérieur à 0.' };
  }
  return { ok: true, valeur };
}

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>(DEPENSES_INITIALES);
  const [nextId, setNextId] = useState<number>(5);

  const [libelle, setLibelle] = useState<string>('');
  const [montantTexte, setMontantTexte] = useState<string>('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState<string>('');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('toutes');

  function reinitialiserFormulaire() {
    setLibelle('');
    setMontantTexte('');
    setCategorie('Cours');
    setErreur('');
    setEditingId(null);
  }

  function soumettreFormulaire() {
    const libelleNettoye = libelle.trim();
    if (!libelleNettoye) {
      setErreur('Le libellé ne peut pas être vide.');
      return;
    }

    const resMontant = validerMontant(montantTexte);
    if (!resMontant.ok) {
      setErreur(resMontant.message);
      return;
    }

    if (editingId === null) {
      const nouvelle: Depense = {
        id: nextId,
        libelle: libelleNettoye,
        montant: resMontant.valeur,
        categorie,
        validee: false,
      };
      setDepenses((prev) => [...prev, nouvelle]);
      setNextId((prev) => prev + 1);
      setLibelle('');
      setMontantTexte('');
      setCategorie('Cours');
      setErreur('');
    } else {
      setDepenses((prev) =>
        prev.map((d) =>
          d.id === editingId
            ? { ...d, libelle: libelleNettoye, montant: resMontant.valeur, categorie }
            : d
        )
      );
      reinitialiserFormulaire();
    }
  }

  function demarrerEdition(item: Depense) {
    setEditingId(item.id);
    setLibelle(item.libelle);
    setMontantTexte(String(item.montant));
    setCategorie(item.categorie);
    setErreur('');
  }

  function basculerValidation(id: number) {
    setDepenses((prev) =>
      prev.map((d) => (d.id === id ? { ...d, validee: !d.validee } : d))
    );
  }

  function supprimer(id: number) {
    setDepenses((prev) => prev.filter((d) => d.id !== id));
    if (editingId === id) {
      reinitialiserFormulaire();
    }
  }

  const totalDepenses = depenses.length;
  const montantTotal = depenses.reduce((somme, d) => somme + d.montant, 0);
  const montantValide = depenses
    .filter((d) => d.validee)
    .reduce((somme, d) => somme + d.montant, 0);
  const montantEnAttente = depenses
    .filter((d) => !d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const solde = BUDGET_INITIAL - montantTotal;
  const texteBudget =
    solde >= 0
      ? `Budget restant: ${solde} MAD`
      : `Budget dépassé de ${Math.abs(solde)} MAD`;

  const listeVisible =
    filtre === 'en_attente' ? depenses.filter((d) => !d.validee) : depenses;

  return (
    <SafeAreaView style={styles.ecran}>
      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>

      <View style={styles.blocStats}>
        <Text style={styles.texteStats}>
          Nombre: {totalDepenses} | Total: {montantTotal} MAD
        </Text>
        <Text style={styles.texteStats}>
          Validées: {montantValide} MAD | En attente: {montantEnAttente} MAD
        </Text>
        <Text style={[styles.texteBudget, solde < 0 ? styles.rouge : styles.vert]}>
          {texteBudget}
        </Text>
      </View>

      <View style={styles.blocForm}>
        <TextInput
          style={styles.champ}
          placeholder="Libellé (ex: Cahier)"
          value={libelle}
          onChangeText={setLibelle}
        />
        <TextInput
          style={styles.champ}
          placeholder="Montant (ex: 12.5 ou 12,5)"
          value={montantTexte}
          onChangeText={setMontantTexte}
          keyboardType="decimal-pad"
        />

        <View style={styles.ligne}>
          {CATEGORIES.map((cat) => {
            const selectionnee = categorie === cat;
            return (
              <Pressable
                key={cat}
                style={[styles.boutonCat, selectionnee && styles.boutonActif]}
                onPress={() => setCategorie(cat)}
              >
                <Text style={[styles.texteCat, selectionnee && styles.texteActif]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {erreur !== '' && <Text style={styles.erreur}>{erreur}</Text>}

        <View style={styles.ligne}>
          <Pressable style={styles.boutonPrimaire} onPress={soumettreFormulaire}>
            <Text style={styles.textePrimaire}>
              {editingId === null ? 'Ajouter' : 'Enregistrer'}
            </Text>
          </Pressable>

          {editingId !== null && (
            <Pressable style={styles.boutonSecondaire} onPress={reinitialiserFormulaire}>
              <Text style={styles.texteSecondaire}>Annuler</Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.ligne}>
        <Pressable
          style={[styles.boutonFiltre, filtre === 'toutes' && styles.boutonFiltreActif]}
          onPress={() => setFiltre('toutes')}
        >
          <Text style={[styles.texteFiltre, filtre === 'toutes' && styles.texteActif]}>
            Toutes
          </Text>
        </Pressable>
        <Pressable
          style={[styles.boutonFiltre, filtre === 'en_attente' && styles.boutonFiltreActif]}
          onPress={() => setFiltre('en_attente')}
        >
          <Text
            style={[styles.texteFiltre, filtre === 'en_attente' && styles.texteActif]}
          >
            En attente
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={listeVisible}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.liste}
        ListEmptyComponent={
          <Text style={styles.vide}>Aucune dépense à afficher.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.titreCarte}>
              {item.libelle}: {item.montant} MAD
            </Text>
            <Text style={styles.detailCarte}>
              {item.categorie} — {item.validee ? 'Validée' : 'En attente'}
            </Text>

            <View style={styles.ligne}>
              <Pressable
                style={styles.boutonAction}
                onPress={() => basculerValidation(item.id)}
              >
                <Text style={styles.texteAction}>
                  {item.validee ? 'En attente' : 'Valider'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.boutonAction}
                onPress={() => demarrerEdition(item)}
              >
                <Text style={styles.texteAction}>Modifier</Text>
              </Pressable>

              <Pressable
                style={[styles.boutonAction, styles.boutonSuppr]}
                onPress={() => supprimer(item.id)}
              >
                <Text style={styles.texteSuppr}>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1,
    backgroundColor: '#f5f7fb',
    padding: 14,
  },
  titre: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  sousTitre: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 10,
  },
  blocStats: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    gap: 4,
  },
  texteStats: {
    fontSize: 13,
    color: '#1e293b',
  },
  texteBudget: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
  },
  vert: {
    color: '#15803d',
  },
  rouge: {
    color: '#b91c1c',
  },
  blocForm: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    gap: 8,
  },
  champ: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
  },
  ligne: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  boutonCat: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    alignItems: 'center',
  },
  boutonActif: {
    backgroundColor: '#1d4ed8',
    borderColor: '#1d4ed8',
  },
  texteCat: {
    fontSize: 13,
    color: '#1e293b',
    fontWeight: '600',
  },
  texteActif: {
    color: '#ffffff',
  },
  erreur: {
    color: '#b91c1c',
    fontSize: 12,
    fontWeight: '600',
  },
  boutonPrimaire: {
    flex: 1,
    backgroundColor: '#1d4ed8',
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  textePrimaire: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  boutonSecondaire: {
    paddingHorizontal: 14,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#94a3b8',
    borderRadius: 6,
  },
  texteSecondaire: {
    color: '#334155',
    fontWeight: '600',
  },
  boutonFiltre: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
  },
  boutonFiltreActif: {
    backgroundColor: '#0f172a',
  },
  texteFiltre: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e293b',
  },
  liste: {
    gap: 8,
    paddingBottom: 20,
  },
  vide: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 20,
  },
  carte: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 8,
    gap: 4,
  },
  titreCarte: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  detailCarte: {
    fontSize: 12,
    color: '#475569',
    marginBottom: 4,
  },
  boutonAction: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#eff6ff',
  },
  texteAction: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1d4ed8',
  },
  boutonSuppr: {
    backgroundColor: '#fef2f2',
  },
  texteSuppr: {
    fontSize: 12,
    fontWeight: '600',
    color: '#b91c1c',
  },
});