import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Tache = {
  id: number;
  titre: string;
  faite: boolean;
};

type CarteTacheProps = {
  tache: Tache;
  onChanger: (id: number) => void;
  onSupprimer: (id: number) => void;
};

function CarteTache({ tache, onChanger, onSupprimer }: CarteTacheProps) {
  return (
    <View style={styles.carte}>
      <Text style={styles.titreCarte}>{tache.titre}</Text>
      <Text style={tache.faite ? styles.terminee : styles.attente}>
        {tache.faite ? 'Terminée' : 'À faire'}
      </Text>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Changer le statut: ${tache.titre}`}
          onPress={() => onChanger(tache.id)}
          style={styles.boutonClair}
        >
          <Text style={styles.texteClair}>Changer</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Supprimer: ${tache.titre}`}
          onPress={() => onSupprimer(tache.id)}
          style={styles.boutonClair}
        >
          <Text style={styles.texteClair}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function App() {
  const [saisie, setSaisie] = useState('');
  const [message, setMessage] = useState('');
  const [taches, setTaches] = useState<Tache[]>([
    { id: 1, titre: 'Lire le cours', faite: false },
    { id: 2, titre: 'Installer Expo', faite: true },
  ]);

  const restantes = taches.filter((t) => !t.faite).length;

  function ajouter() {
    const titre = saisie.trim();
    if (titre.length === 0) {
      setMessage('Saisissez une tâche avant de valider.');
      return;
    }

    setTaches((avant) => {
      const id = avant.reduce((max, t) => Math.max(max, t.id), 0) + 1;
      return [...avant, { id, titre, faite: false }];
    });

    setSaisie('');
    setMessage('Tâche ajoutée.');
  }

  function changer(id: number) {
    setTaches((avant) =>
      avant.map((t) => (t.id === id ? { ...t, faite: !t.faite } : t))
    );
    setMessage('Statut mis à jour.');
  }

  function supprimer(id: number) {
    setTaches((avant) => avant.filter((t) => t.id !== id));
    setMessage('Tâche supprimée.');
  }

  return (
    <View style={styles.page}>
      <FlatList
        data={taches}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <CarteTache
            tache={item}
            onChanger={changer}
            onSupprimer={supprimer}
          />
        )}
        ListHeaderComponent={
          <View style={styles.entete}>
            <Text style={styles.titre}>CampusTasks+</Text>
            <Text style={styles.sousTitre}>Mes tâches universitaires</Text>
            <TextInput
              accessibilityLabel="Titre de la tâche"
              placeholder="Ex.: Réviser JSX"
              value={saisie}
              onChangeText={setSaisie}
              style={styles.champ}
            />
            <Pressable
              accessibilityRole="button"
              onPress={ajouter}
              style={styles.bouton}
            >
              <Text style={styles.texteBouton}>Ajouter la tâche</Text>
            </Pressable>
            {message.length > 0 && (
              <Text style={styles.message}>{message}</Text>
            )}
            <Text style={styles.compteur}>
              Tâches restantes : {restantes} / {taches.length}
            </Text>
          </View>
        }
        contentContainerStyle={styles.contenu}
        ListEmptyComponent={
          <Text style={styles.vide}>Aucune tâche pour le moment.</Text>
        }
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#F2F7FD', paddingTop: 45 },
  contenu: { paddingHorizontal: 18, paddingBottom: 32 },
  entete: { marginBottom: 14 },
  titre: { fontSize: 27, fontWeight: '700', color: '#00235C' },
  sousTitre: { fontSize: 15, color: '#566278', marginBottom: 16 },
  champ: {
    borderWidth: 1,
    borderColor: '#B8CEE8',
    borderRadius: 9,
    backgroundColor: 'white',
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 16,
    color: '#00235C',
    marginBottom: 10,
  },
  bouton: {
    backgroundColor: '#003796',
    borderRadius: 9,
    paddingVertical: 12,
    alignItems: 'center',
  },
  texteBouton: { color: 'white', fontSize: 16, fontWeight: '700' },
  message: { color: '#8C4D00', marginTop: 8, fontSize: 13 },
  compteur: {
    color: '#00235C',
    fontWeight: '700',
    marginTop: 15,
    fontSize: 15,
  },
  carte: {
    backgroundColor: 'white',
    borderRadius: 11,
    padding: 14,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#DAE6F5',
  },
  titreCarte: {
    fontSize: 17,
    color: '#00235C',
    fontWeight: '700',
    marginBottom: 4,
  },
  terminee: { color: '#167049', marginBottom: 9 },
  attente: { color: '#995B19', marginBottom: 9 },
  actions: { flexDirection: 'row', flexWrap: 'wrap' },
  boutonClair: {
    backgroundColor: '#E7F0FF',
    borderRadius: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    marginRight: 9,
    marginBottom: 2,
  },
  texteClair: { color: '#003796', fontWeight: '600' },
  vide: { textAlign: 'center', color: '#566278', marginTop: 25 },
});