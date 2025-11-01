import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import api from '../../services/api';
import NoteCard from '../../components/NoteCard';
import { COLORS } from '../../utils/constants';

const BrowseScreen = () => {
  const navigation = useNavigation();
  const [notes, setNotes] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  const [institution, setInstitution] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchNotes = async (page = 1) => {
    try {
      const params = {
        page,
        limit: 20,
        search: query || undefined,
        institution: institution || undefined,
        sortBy: sortBy || 'createdAt',
        order: 'DESC',
      };
      
      // Remove undefined params
      Object.keys(params).forEach(key => params[key] === undefined && delete params[key]);
      
      const res = await api.get('/notes', { params });
      // Backend returns { notes: [...], totalNotes: X, currentPage: Y, totalPages: Z }
      setNotes(res.data.notes || []);
      setTotalPages(res.data.totalPages || 1);
      setCurrentPage(page);
    } catch (error) {
      console.error('Error fetching notes:', error);
      setNotes([]);
    }
  };

  useEffect(() => {
    fetchNotes(1);
  }, [sortBy, institution]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchNotes(1);
    } finally {
      setRefreshing(false);
    }
  }, [query, institution, sortBy]);

  const handleSearch = () => {
    fetchNotes(1);
  };

  const filtered = notes.filter((n) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title?.toLowerCase().includes(q) ||
      n.course?.toLowerCase().includes(q) ||
      n.courseCode?.toLowerCase().includes(q) ||
      n.description?.toLowerCase().includes(q)
    );
  });

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search by title or course"
        value={query}
        onChangeText={setQuery}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <NoteCard 
            note={item} 
            onPress={() => navigation.navigate('NoteDetail', { id: item.id })} 
          />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ paddingVertical: 10 }}
        ListEmptyComponent={<Text style={styles.empty}>No notes found</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: COLORS.bg },
  search: { backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, padding: 12, marginBottom: 10 },
  empty: { textAlign: 'center', color: COLORS.muted, marginTop: 20 },
});

export default BrowseScreen;
